/**
 * 文档模型：以 ProseMirror / Tiptap 的 JSON 作为唯一数据源。
 * Web 端由 Tiptap 直接读写这份 JSON；小程序端通过 blocks <-> doc 互转，保证双端同一份数据。
 */

export function emptyDoc() {
  return { type: 'doc', content: [{ type: 'paragraph' }] }
}

export function textOf(node) {
  if (!node) return ''
  if (node.type === 'text') return node.text || ''
  if (!node.content) return ''
  return node.content.map(textOf).join('')
}

function inlineContent(text) {
  return text ? [{ type: 'text', text }] : []
}

/** ProseMirror JSON -> 扁平块列表（小程序编辑用） */
export function docToBlocks(doc) {
  const blocks = []
  const content = (doc && doc.content) || []

  content.forEach((node) => {
    if (node.type === 'heading') {
      blocks.push({ type: 'heading', level: (node.attrs && node.attrs.level) || 1, text: textOf(node) })
      return
    }
    if (node.type === 'taskList') {
      ;(node.content || []).forEach((item) => {
        blocks.push({ type: 'task', text: textOf(item), checked: !!(item.attrs && item.attrs.checked) })
      })
      return
    }
    if (node.type === 'bulletList') {
      ;(node.content || []).forEach((item) => {
        blocks.push({ type: 'bullet', text: textOf(item) })
      })
      return
    }
    if (node.type === 'paragraph') {
      blocks.push({ type: 'paragraph', text: textOf(node) })
    }
  })

  if (!blocks.length) blocks.push({ type: 'paragraph', text: '' })
  return blocks
}

/** 扁平块列表 -> ProseMirror JSON（连续待办合并成一个 taskList） */
export function blocksToDoc(blocks) {
  const content = []
  let taskList = null

  const flushTaskList = () => {
    if (taskList) {
      content.push(taskList)
      taskList = null
    }
  }

  ;(blocks || []).forEach((block) => {
    if (block.type === 'task') {
      if (!taskList) taskList = { type: 'taskList', content: [] }
      taskList.content.push({
        type: 'taskItem',
        attrs: { checked: !!block.checked },
        content: [{ type: 'paragraph', content: inlineContent(block.text) }]
      })
      return
    }

    flushTaskList()

    if (block.type === 'heading') {
      content.push({
        type: 'heading',
        attrs: { level: block.level || 1 },
        content: inlineContent(block.text)
      })
    } else if (block.type === 'bullet') {
      content.push({
        type: 'bulletList',
        content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: inlineContent(block.text) }] }
        ]
      })
    } else {
      content.push({ type: 'paragraph', content: inlineContent(block.text) })
    }
  })

  flushTaskList()
  return { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] }
}

/** 列表页用的标题 / 摘要 / 字数 */
export function docSummary(doc) {
  const lines = docToBlocks(doc)
    .map((block) => (block.text || '').trim())
    .filter(Boolean)

  return {
    title: lines.length ? lines[0].slice(0, 30) : '无标题笔记',
    excerpt: lines.slice(1).join(' ').slice(0, 60) || (lines.length ? '' : '暂无内容'),
    count: lines.join('').length
  }
}

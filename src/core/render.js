import { docToBlocks } from './doc'

/**
 * 共享渲染器：把文档 JSON 转成 uni-app <rich-text> 的 nodes。
 * H5 与小程序走的是同一套转换逻辑，只有渲染引擎不同，因此两端样式基本一致。
 */

const TYPO = {
  heading1: 'font-size:22px;font-weight:600;line-height:1.4;margin:0 0 8px;',
  heading2: 'font-size:18px;font-weight:600;line-height:1.4;margin:0 0 8px;',
  paragraph: 'font-size:15px;line-height:1.6;margin:0 0 8px;',
  bullet: 'font-size:15px;line-height:1.6;margin:0 0 8px;padding-left:12px;',
  task: 'font-size:15px;line-height:1.6;margin:0 0 8px;',
  taskDone: 'font-size:15px;line-height:1.6;margin:0 0 8px;color:#8a8a8e;text-decoration:line-through;'
}

export function docToNodes(doc) {
  return docToBlocks(doc).map((block) => {
    let style = TYPO.paragraph
    let text = block.text

    if (block.type === 'heading') {
      style = block.level === 1 ? TYPO.heading1 : TYPO.heading2
    } else if (block.type === 'bullet') {
      style = TYPO.bullet
      text = `• ${text}`
    } else if (block.type === 'task') {
      style = block.checked ? TYPO.taskDone : TYPO.task
      text = `${block.checked ? '☑' : '☐'} ${text}`
    }

    return {
      name: 'div',
      attrs: { style },
      children: [{ type: 'text', text: text || ' ' }]
    }
  })
}

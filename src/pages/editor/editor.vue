<template>
  <view class="page">
    <view class="bar">
      <text class="status">{{ status }}</text>
      <text class="toggle" @tap="togglePreview">{{ preview ? '编辑' : '预览' }}</text>
    </view>

    <note-preview v-if="preview" :doc="doc" />

    <view v-show="!preview">
      <!-- #ifdef H5 -->
      <editor-web v-if="ready" :doc="doc" @change="onWebChange" />
      <!-- #endif -->

      <!-- #ifndef H5 -->
      <editor-mp
        v-if="ready"
        :blocks="blocks"
        @input="onMpInput"
        @toggle="onMpToggle"
        @add="onMpAdd"
        @remove="onMpRemove"
      />
      <!-- #endif -->
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { emptyDoc, docToBlocks, blocksToDoc } from '../../core/doc'
import { getNote, updateNoteContent, formatTime } from '../../core/store'
import NotePreview from '../../components/note-preview.vue'

// #ifdef H5
import EditorWeb from '../../components/editor-web.vue'
// #endif

// #ifndef H5
import EditorMp from '../../components/editor-mp.vue'
// #endif

const noteId = ref('')
const doc = ref(emptyDoc())
const blocks = ref(docToBlocks(emptyDoc()))
const ready = ref(false)
const preview = ref(false)
const status = ref('')

let timer = null

onLoad((query) => {
  const note = getNote(query.id)
  if (!note) {
    uni.showToast({ title: '笔记不存在', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 600)
    return
  }
  noteId.value = note.id
  doc.value = note.doc
  blocks.value = docToBlocks(note.doc)
  ready.value = true
  status.value = `已保存 ${formatTime(note.updatedAt)}`
})

onUnload(() => {
  flush()
})

/** 自动保存：本地先写成功，云同步留给 M2 */
function scheduleSave() {
  status.value = '保存中…'
  if (timer) clearTimeout(timer)
  timer = setTimeout(flush, 800)
}

function flush() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (!noteId.value) return
  // #ifndef H5
  // 小程序端：块数组才是真源，文档只在落盘时重建一次，避免每次按键 O(n) 重算
  doc.value = blocksToDoc(blocks.value)
  // #endif
  const saved = updateNoteContent(noteId.value, doc.value)
  if (saved) status.value = `已保存 ${formatTime(saved.updatedAt)}`
}

function onWebChange(nextDoc) {
  doc.value = nextDoc
  scheduleSave()
}

/* 小程序端：所有写操作都落到 blocks 上，且原地修改、不换数组引用，
   这样 v-for 只更新受影响的那一项，不会整列表重渲染 */
function onMpInput({ index, text }) {
  const block = blocks.value[index]
  if (!block || block.text === text) return
  block.text = text
  scheduleSave()
}

function onMpToggle({ index }) {
  const block = blocks.value[index]
  if (!block) return
  block.checked = !block.checked
  scheduleSave()
}

function onMpAdd({ blockType }) {
  blocks.value.push({ type: blockType, level: 1, text: '', checked: false })
  scheduleSave()
}

function onMpRemove({ index }) {
  if (blocks.value.length === 1) {
    blocks.value[0].text = ''
    blocks.value[0].checked = false
  } else {
    blocks.value.splice(index, 1)
  }
  scheduleSave()
}

function togglePreview() {
  flush()
  preview.value = !preview.value
}
</script>

<style>
.page {
  min-height: 100vh;
  background-color: #ffffff;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx;
  background-color: #f7f7f8;
  border-bottom: 1rpx solid #e5e5ea;
}

.status {
  font-size: 24rpx;
  color: #8a8a8e;
}

.toggle {
  font-size: 26rpx;
  color: #004d26;
  background-color: #e5fff2;
  border: 1rpx solid #0fdc78;
  border-radius: 8rpx;
  padding: 6rpx 20rpx;
}
</style>

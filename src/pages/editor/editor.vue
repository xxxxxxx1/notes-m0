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
      <editor-mp v-if="ready" :blocks="blocks" @change="onMpChange" />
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
  const saved = updateNoteContent(noteId.value, doc.value)
  if (saved) status.value = `已保存 ${formatTime(saved.updatedAt)}`
}

function onWebChange(nextDoc) {
  doc.value = nextDoc
  scheduleSave()
}

function onMpChange(nextBlocks) {
  blocks.value = nextBlocks
  doc.value = blocksToDoc(nextBlocks)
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
  background-color: #eaf2ff;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx;
  background-color: #dcebff;
  border-bottom: 1rpx solid #c7dcf7;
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

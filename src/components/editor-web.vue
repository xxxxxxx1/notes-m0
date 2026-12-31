<template>
  <view class="web-editor">
    <view class="toolbar">
      <text class="tool-btn" :class="{ active: isActive('paragraph') }" @tap="setParagraph">正文</text>
      <text class="tool-btn" :class="{ active: isActive('heading', { level: 1 }) }" @tap="toggleHeading(1)">H1</text>
      <text class="tool-btn" :class="{ active: isActive('heading', { level: 2 }) }" @tap="toggleHeading(2)">H2</text>
      <text class="tool-btn" :class="{ active: isActive('taskList') }" @tap="toggleTaskList">待办</text>
      <text class="tool-btn" :class="{ active: isActive('bold') }" @tap="toggleBold">B</text>
      <text class="tool-btn" @tap="undo">撤销</text>
      <text class="tool-btn" @tap="redo">重做</text>
    </view>

    <editor-content v-if="editor" :editor="editor" class="content" />
  </view>
</template>

<script setup>
/**
 * Web / H5 端编辑器：Tiptap(ProseMirror) 直接以文档 JSON 为数据源。
 * 只在 H5 构建中引入，小程序构建由 editor-mp.vue 顶替（见 pages/editor/editor.vue 条件编译）。
 */
import { onBeforeUnmount, watch } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'

const props = defineProps({
  doc: { type: Object, required: true }
})

const emit = defineEmits(['change'])

const editor = useEditor({
  content: props.doc,
  extensions: [
    StarterKit.configure({ heading: { levels: [1, 2] } }),
    TaskList,
    TaskItem.configure({ nested: false })
  ],
  onUpdate: ({ editor: instance }) => {
    emit('change', instance.getJSON())
  }
})

watch(
  () => props.doc,
  (next) => {
    const instance = editor.value
    if (!instance) return
    if (JSON.stringify(instance.getJSON()) === JSON.stringify(next)) return
    instance.commands.setContent(next, false)
  }
)

onBeforeUnmount(() => {
  if (editor.value) editor.value.destroy()
})

function withEditor(fn) {
  const instance = editor.value
  if (!instance) return
  fn(instance.chain().focus()).run()
}

function isActive(name, attrs) {
  const instance = editor.value
  if (!instance) return false
  return instance.isActive(name, attrs)
}

function setParagraph() {
  withEditor((chain) => chain.setParagraph())
}

function toggleHeading(level) {
  withEditor((chain) => chain.toggleHeading({ level }))
}

function toggleTaskList() {
  withEditor((chain) => chain.toggleTaskList())
}

function toggleBold() {
  withEditor((chain) => chain.toggleBold())
}

function undo() {
  withEditor((chain) => chain.undo())
}

function redo() {
  withEditor((chain) => chain.redo())
}
</script>

<style>
.web-editor {
  min-height: 100vh;
  background-color: #ffffff;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  padding: 16rpx 24rpx;
  background-color: #f7f7f8;
  border-bottom: 1rpx solid #e5e5ea;
  position: sticky;
  top: 0;
  z-index: 10;
}

.tool-btn {
  font-size: 26rpx;
  color: #171717;
  background-color: #ffffff;
  border: 1rpx solid #e5e5ea;
  border-radius: 8rpx;
  padding: 8rpx 24rpx;
}

.tool-btn.active {
  color: #004d26;
  background-color: #e5fff2;
  border-color: #0fdc78;
}

.content {
  padding: 24rpx 32rpx 200rpx;
}

.content .ProseMirror {
  outline: none;
  min-height: 60vh;
  font-size: 15px;
  line-height: 1.6;
}

.content .ProseMirror h1 {
  font-size: 22px;
  font-weight: 600;
  margin: 8px 0;
}

.content .ProseMirror h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 8px 0;
}

.content .ProseMirror p {
  margin: 0 0 8px;
}

.content .ProseMirror ul {
  list-style: none;
  padding-left: 0;
  margin: 0 0 8px;
}

.content .ProseMirror ul[data-type='taskList'] li {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.content .ProseMirror ul[data-type='taskList'] li > label {
  margin-top: 2px;
}

.content .ProseMirror ul[data-type='taskList'] li[data-checked='true'] > div {
  color: #8a8a8e;
  text-decoration: line-through;
}

.content .ProseMirror ul[data-type='taskList'] li > div {
  flex: 1;
}

.content .ProseMirror ul:not([data-type='taskList']) li {
  padding-left: 16px;
  position: relative;
}

.content .ProseMirror ul:not([data-type='taskList']) li::before {
  content: '•';
  position: absolute;
  left: 0;
}
</style>

<template>
  <view class="block-editor">
    <view class="toolbar">
      <text class="tool-btn" @tap="addBlock('paragraph')">+ 段落</text>
      <text class="tool-btn" @tap="addBlock('heading')">+ 标题</text>
      <text class="tool-btn" @tap="addBlock('task')">+ 待办</text>
    </view>

    <view v-for="(block, index) in blocks" :key="index" class="row" :class="block.type">
      <text v-if="block.type === 'task'" class="checkbox" @tap="toggleTask(index)">
        {{ block.checked ? '☑' : '☐' }}
      </text>
      <text v-else-if="block.type === 'bullet'" class="bullet">•</text>

      <textarea
        class="input"
        :class="{ done: block.type === 'task' && block.checked }"
        :value="block.text"
        :placeholder="placeholderOf(block)"
        :maxlength="-1"
        auto-height
        @input="onInput(index, $event)"
      />

      <text class="remove" @tap="removeBlock(index)">×</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 小程序端编辑器（M0）：按块编辑，块结构与 Web 端 Tiptap 文档一一对应。
 * 之所以不用 rich-text 直接编辑：rich-text 不支持事件与光标，待办勾选必须由原生块承载。
 */
const props = defineProps({
  blocks: { type: Array, required: true }
})

const emit = defineEmits(['change'])

function emitChange() {
  emit('change', props.blocks.map((block) => ({ ...block })))
}

function placeholderOf(block) {
  if (block.type === 'heading') return '标题'
  if (block.type === 'task') return '待办事项'
  return '正文'
}

function onInput(index, event) {
  const value = event.detail ? event.detail.value : ''
  props.blocks[index].text = value
  emitChange()
}

function toggleTask(index) {
  props.blocks[index].checked = !props.blocks[index].checked
  emitChange()
}

function addBlock(type) {
  props.blocks.push({ type, level: 1, text: '', checked: false })
  emitChange()
}

function removeBlock(index) {
  if (props.blocks.length === 1) {
    props.blocks[0].text = ''
    props.blocks[0].checked = false
    emitChange()
    return
  }
  props.blocks.splice(index, 1)
  emitChange()
}
</script>

<style>
.block-editor {
  padding: 24rpx 32rpx 200rpx;
}

.toolbar {
  display: flex;
  gap: 16rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #e5e5ea;
  margin-bottom: 16rpx;
}

.tool-btn {
  font-size: 26rpx;
  color: #171717;
  background-color: #efeff2;
  border-radius: 999rpx;
  padding: 8rpx 24rpx;
}

.row {
  display: flex;
  align-items: flex-start;
  padding: 10rpx 0;
}

.checkbox,
.bullet {
  width: 44rpx;
  line-height: 56rpx;
  font-size: 32rpx;
  color: #171717;
}

.bullet {
  text-align: center;
}

.input {
  flex: 1;
  font-size: 30rpx;
  line-height: 1.6;
  min-height: 56rpx;
  padding: 8rpx 0;
  width: auto;
}

.heading .input {
  font-size: 36rpx;
  font-weight: 600;
}

.input.done {
  color: #8a8a8e;
  text-decoration: line-through;
}

.remove {
  width: 44rpx;
  text-align: right;
  font-size: 32rpx;
  color: #c7c7cc;
  line-height: 56rpx;
}
</style>

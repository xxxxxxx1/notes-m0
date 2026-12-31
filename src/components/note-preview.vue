<template>
  <view class="preview">
    <rich-text :nodes="nodes" />
  </view>
</template>

<script setup>
/**
 * 共享渲染器：同一份文档 JSON -> rich-text nodes，H5 与小程序完全同源。
 * 这是"M0 双端渲染一致"的验收点。
 */
import { computed } from 'vue'
import { docToNodes } from '../core/render'

const props = defineProps({
  doc: { type: Object, required: true }
})

const nodes = computed(() => docToNodes(props.doc))
</script>

<style>
.preview {
  padding: 24rpx 32rpx 200rpx;
  background-color: #ffffff;
  min-height: 100vh;
}
</style>

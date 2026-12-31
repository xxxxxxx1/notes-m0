<template>
  <view class="page">
    <view class="search">
      <input
        v-model="keyword"
        class="search-input"
        placeholder="搜索笔记"
        placeholder-class="search-placeholder"
        confirm-type="search"
      />
    </view>

    <view v-if="notes.length === 0" class="empty">
      <text class="empty-text">还没有笔记，点右下角「＋」新建一篇</text>
    </view>

    <view v-for="note in notes" :key="note.id" class="note" @tap="open(note)">
      <text class="note-title">{{ note.title }}</text>
      <text class="note-excerpt">{{ note.excerpt }}</text>
      <text class="note-meta">{{ formatTime(note.updatedAt) }} · {{ note.count }} 字</text>
    </view>

    <view class="fab" @tap="create">
      <text class="fab-icon">＋</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { ensureLoaded, listNotes, createNote, formatTime } from '../../core/store'

const keyword = ref('')
const notes = computed(() => listNotes(keyword.value))

onShow(() => {
  ensureLoaded()
})

function open(note) {
  uni.navigateTo({ url: `/pages/editor/editor?id=${note.id}` })
}

function create() {
  const note = createNote()
  uni.navigateTo({ url: `/pages/editor/editor?id=${note.id}` })
}
</script>

<style>
.page {
  min-height: 100vh;
  padding: 24rpx 32rpx 200rpx;
  background-color: #ffffff;
}

.search {
  padding-bottom: 24rpx;
}

.search-input {
  height: 72rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  background-color: #efeff2;
  border-radius: 16rpx;
}

.search-placeholder {
  color: #8a8a8e;
}

.empty {
  padding: 160rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #8a8a8e;
}

.note {
  padding: 24rpx;
  margin-bottom: 16rpx;
  background-color: #ffffff;
  border: 1rpx solid #ececf0;
  border-radius: 20rpx;
}

.note-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #171717;
  margin-bottom: 8rpx;
}

.note-excerpt {
  display: block;
  font-size: 26rpx;
  color: #52525b;
  margin-bottom: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-meta {
  display: block;
  font-size: 24rpx;
  color: #8a8a8e;
}

.fab {
  position: fixed;
  right: 40rpx;
  bottom: 80rpx;
  width: 108rpx;
  height: 108rpx;
  border-radius: 999rpx;
  background-color: #0fdc78;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(15, 220, 120, 0.35);
}

.fab-icon {
  font-size: 56rpx;
  color: #004d26;
  line-height: 1;
}
</style>

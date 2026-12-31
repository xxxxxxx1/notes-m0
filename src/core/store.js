import { reactive } from 'vue'
import { emptyDoc, docSummary } from './doc'

/**
 * 极简本地仓库：M0 只做本地存储（uni.setStorageSync），
 * M2 接入云端同步时，把 persist / updateNoteContent 换成"本地先写 + 队列上云"即可。
 */

const STORAGE_KEY = 'notes:m0:v1'

export const state = reactive({ notes: [] })

let loaded = false

function persist() {
  uni.setStorageSync(STORAGE_KEY, state.notes)
}

export function ensureLoaded() {
  if (loaded) return
  loaded = true
  const raw = uni.getStorageSync(STORAGE_KEY)
  if (Array.isArray(raw)) state.notes = raw
}

export function listNotes(keyword = '') {
  ensureLoaded()
  const sorted = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt)
  const key = keyword.trim().toLowerCase()
  if (!key) return sorted
  return sorted.filter(
    (note) => note.title.toLowerCase().includes(key) || note.excerpt.toLowerCase().includes(key)
  )
}

export function getNote(id) {
  ensureLoaded()
  return state.notes.find((note) => note.id === id) || null
}

export function createNote() {
  ensureLoaded()
  const now = Date.now()
  const note = {
    id: `n_${now}_${Math.random().toString(36).slice(2, 8)}`,
    title: '无标题笔记',
    excerpt: '暂无内容',
    count: 0,
    doc: emptyDoc(),
    createdAt: now,
    updatedAt: now,
    version: 1
  }
  state.notes.unshift(note)
  persist()
  return note
}

export function updateNoteContent(id, doc) {
  ensureLoaded()
  const note = state.notes.find((item) => item.id === id)
  if (!note) return null
  const summary = docSummary(doc)
  note.doc = doc
  note.title = summary.title
  note.excerpt = summary.excerpt
  note.count = summary.count
  note.updatedAt = Date.now()
  note.version += 1
  persist()
  return note
}

export function removeNote(id) {
  ensureLoaded()
  const index = state.notes.findIndex((note) => note.id === id)
  if (index === -1) return
  state.notes.splice(index, 1)
  persist()
}

export function formatTime(timestamp) {
  const date = new Date(timestamp)
  const pad = (value) => String(value).padStart(2, '0')
  const today = new Date()
  const sameDay =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()

  if (sameDay) return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

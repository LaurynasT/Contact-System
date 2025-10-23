import { defineStore } from 'pinia'
import { ref, readonly } from 'vue'
import type { Notification } from '@/Interfaces/Notification'

export const useNotificationStore = defineStore('notification', () => {
  const list = ref<Notification[]>([])
  let timeout: ReturnType<typeof setTimeout> | null = null

  const recentHiddenMessages = new Map<string, number>() 

  function enqueue(message: string, type: 'error' | 'success') {
    const now = Date.now()

   
    const alreadyVisible = list.value.find((n) => n.message === message && n.type === type)
    if (alreadyVisible) return

    const id = now.toString()
    const notification: Notification = { id, message, type }
    list.value.push(notification)
    processList()
  }

  function showError(message: string) {
    enqueue(message, 'error')
  }

  function showSuccess(message: string) {
    enqueue(message, 'success')
  }

  function remove(id: string) {
    const toRemove = list.value.find((n) => n.id === id)
    if (toRemove) {
      recentHiddenMessages.set(toRemove.message, Date.now())
    }

    if (timeout) {
      clearTimeout(timeout)
      timeout = null
    }

    list.value = list.value.filter((n) => n.id !== id)
    processList()
  }

  function processList() {
    if (timeout || list.value.length === 0) return

    const next = list.value[0]
    timeout = setTimeout(() => {
      remove(next.id)
    }, 3000)
  }

  function clear() {
    if (timeout) {
      clearTimeout(timeout)
      timeout = null
    }
    list.value = []
    recentHiddenMessages.clear()
  }

  return {
    list: readonly(list),
    clear,
    showError,
    showSuccess,
    remove,
  }
})

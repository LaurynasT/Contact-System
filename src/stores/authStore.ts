import { defineStore } from 'pinia'
import { ref, readonly, onMounted, onUnmounted } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const tokenKey = 'access_token'
  const loggedIn = ref(!!localStorage.getItem(tokenKey))

  function onStorage(event: StorageEvent) {
    if (event.key === tokenKey) {
      loggedIn.value = !!event.newValue
    }
  }

  function setToken(token: string) {
    localStorage.setItem(tokenKey, token)
    loggedIn.value = true
  }

  function getToken(): string | null {
    return localStorage.getItem(tokenKey)
  }

  function removeToken() {
    localStorage.removeItem(tokenKey)
    localStorage.removeItem('permission_id')
    loggedIn.value = false
  }

  function refreshAuth() {
    loggedIn.value = !!getToken()
  }

  function useAuthState() {
    onMounted(() => {
      window.addEventListener('storage', onStorage)
    })

    onUnmounted(() => {
      window.removeEventListener('storage', onStorage)
    })
  }

  return {
    loggedIn: readonly(loggedIn),
    setToken,
    getToken,
    removeToken,
    refreshAuth,
    useAuthState,
  }
})

import { fetchData } from '@/services/api'
import type { Permission } from '@/Interfaces/Permissions'
import type { User } from '@/Interfaces/Users'
import type { JwtPayload } from '@/Interfaces/JwtPayload'
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { jwtDecode } from 'jwt-decode'

const permissions = ref<Permission | null>(null)
const user = ref<User | null>(null)
const serverDown = ref(false)
const loaded = ref(false)

let userFetched = false
let permissionsFetched = false
let isFetchingPermissions = false

let retryIntervalId: ReturnType<typeof setInterval> | null = null

export function getUserIdFromJWT(): string | null {
  const auth = useAuthStore()
  const token = auth.getToken()
  if (!token) return null
  try {
    const decoded = jwtDecode<JwtPayload>(token)
    return decoded.id ?? null
  } catch (e) {
    return null
  }
}

async function fetchUser() {
  const id = getUserIdFromJWT()
  if (!id || userFetched) return

  try {
    const response = await fetchData<User>(`users/records/${id}`)
    user.value = response
  } catch (err: any) {
    if (err.response?.status === 404) {
      user.value = null
    } else {
    }
  } finally {
    userFetched = true
  }
}

async function fetchPermissions() {
  if (isFetchingPermissions) {
    return
  }

  const auth = useAuthStore()
  if (!auth.loggedIn) {
    permissions.value = null
    permissionsFetched = false
    return
  }

  if (permissionsFetched) return

  isFetchingPermissions = true
  try {
    const id = localStorage.getItem('permission_id')
    if (!id) {
      permissions.value = null
      permissionsFetched = true
      return
    }

    const response = await fetchData<Permission>(`user_permissions/records/${id}`)
    permissions.value = response

    if (!loaded.value) {
      loaded.value = true
    }

    serverDown.value = false

    if (retryIntervalId) {
      clearInterval(retryIntervalId)
      retryIntervalId = null
    }
  } catch (error: any) {
    if (error.response?.status === 404) {
      permissions.value = null
      serverDown.value = true
      if (!retryIntervalId) {
        retryIntervalId = setInterval(() => {
          fetchPermissions()
        }, 5000)
      }
    } else {
    }
  } finally {
    isFetchingPermissions = false
  }
}
export function usePermissions() {
  const auth = useAuthStore()

  function onStorage(event: StorageEvent) {
    if (event.key === 'access_token' || event.key === 'permission_id') {
      permissionsFetched = false
      fetchPermissions()
    }
  }

  onMounted(() => {
    fetchPermissions()
    window.addEventListener('storage', onStorage)
  })

  onUnmounted(() => {
    window.removeEventListener('storage', onStorage)
    if (retryIntervalId) {
      clearInterval(retryIntervalId)
    }
  })

  watch(
    () => auth.loggedIn,
    () => {
      permissionsFetched = false
      fetchPermissions()
    },
  )

  return {
    permissions,
  }
}

export function useUser() {
  const auth = useAuthStore()

  function onStorage(event: StorageEvent) {
    if (event.key === 'access_token') {
      userFetched = false
      fetchUser()
    }
  }

  onMounted(() => {
    fetchUser()
    window.addEventListener('storage', onStorage)
  })

  onUnmounted(() => {
    window.removeEventListener('storage', onStorage)
  })

  watch(
    () => auth.loggedIn,
    () => {
      userFetched = false
      fetchUser()
    },
  )

  return {
    user,
    fetchUser,
  }
}

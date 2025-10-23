<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'
import router from '@/router'
import userIcon from '@/assets/icons/User.png'
import { computed, ref } from 'vue'
import { useUser } from '@/composables/permissions'
import { IMAGE_URL } from '@/services/api'

const { user } = useUser()
const auth = useAuthStore()
const isActive = ref(false)

function toggleDropdown() {
  isActive.value = !isActive.value
}

function handleLogout() {
  auth.removeToken()
  localStorage.removeItem('permission_id')
  router.push('/login')
}

function changePassword() {
  router.push('/changepassword')
}
const avatarSrc = computed(() => {
  if (user.value?.avatar) {
    return `${IMAGE_URL}users/${user.value.id}/${user.value.avatar}`
  }
  return userIcon
})
</script>

<template>
  <nav class="nav nav-bar-color">
    <div class="navbar-start is-flex is-align-items-center navbar-align is-family-sans-serif">
      <RouterLink to="/" class="navbar-item mx-4 has-text-white has-text-weight-medium">
        Kontaktai
      </RouterLink>
      <RouterLink
        v-if="auth.loggedIn"
        to="/companies"
        class="navbar-item mx-6 has-text-white has-text-weight-medium"
      >
        Įmonės
      </RouterLink>
      <RouterLink
        v-if="auth.loggedIn"
        to="/structure"
        class="navbar-item mx-6 has-text-white has-text-weight-medium"
      >
        Struktūra
      </RouterLink>
      <RouterLink
        v-if="auth.loggedIn && user?.username === 'admin'"
        to="/admin"
        class="navbar-item mx-6 has-text-white has-text-weight-medium"
      >
        Paskyros
      </RouterLink>
      <RouterLink
        v-if="!auth.loggedIn"
        to="/login"
        class="navbar-item navbar-end mr-4 has-text-white has-text-weight-medium"
      >
        Prisijungti
      </RouterLink>

      <div
        v-if="auth.loggedIn"
        class="dropdown navbar-end mr-5 is-right"
        :class="{ 'is-active': isActive }"
      >
        <div class="dropdown-trigger">
          <button @click="toggleDropdown" aria-haspopup="true" aria-controls="dropdown-menu3">
            <img :src="avatarSrc" alt="User Avatar" class="image is-64x64 user-avatar" />
          </button>
        </div>
        <div class="dropdown-menu drop-box" id="dropdown-menu3" role="menu">
          <div class="dropdown-content has-background-white has-text-black">
            <a class="dropdown-item has-background-white has-text-black" @click="changePassword">
              Pakeisti slaptažodį
            </a>
            <a
              v-if="auth.loggedIn"
              class="dropdown-item has-background-white has-text-black"
              @click.prevent="handleLogout"
            >
              Atsijungti
            </a>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.nav-bar-color {
  background-color: #1f3f77;
  height: 75px;
}

.navbar-align {
  display: flex;
  align-items: center;
  height: 100%;
}

.drop-box {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
}

.user-avatar {
  border-radius: 50%;
  object-fit: cover;
}
</style>

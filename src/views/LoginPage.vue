<template>
  <div class="bg-color is-flex is-justify-content-center is-align-items-center">
    <button class="back-button" @click="goBack()">
      <img :src="backArrow" />
    </button>
    <div class="box box-width has-background-white">
      <h1 class="title is-size-3 has-text-centered mt-5 has-text-black">Admin prisijungimas:</h1>
      <br />
      <form
        class="is-flex is-flex-direction-column mx-auto form has-text-black"
        @submit.prevent="handleLogin"
      >
        <div>
          <p class="">Elektroninis paštas:</p>
          <input
            class="input mt-1 has-text-black"
            type="email"
            placeholder="Įveskite el. pašto adresą..."
            v-model="email"
            :style="{
              backgroundImage: `url(${emailIcon})`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '10px center',
              backgroundSize: '18px 18px',
              paddingLeft: '35px',
            }"
            required
          />
        </div>
        <br />
        <div>
          <p>Slaptažodis:</p>
          <input
            class="input mt-1 has-text-black"
            type="password"
            placeholder="Įveskite slaptažodį..."
            v-model="password"
            :style="{
              backgroundImage: `url(${lockIcon})`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '10px center',
              backgroundSize: '18px 18px',
              paddingLeft: '35px',
            }"
            required
          />
        </div>
        <p v-if="error" class="errortext">{{ error }}</p>
        <br />
        <div>
          <RouterLink to="/forgotPassword" class="mt-4">Slaptažodžio atkūrimas</RouterLink>
        </div>
        <div>
          <br />
          <button class="button mt-5" type="submit">PRISIJUNGTI</button>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup lang="ts">
import backArrow from '@/assets/icons/Curved Arrow.png'
import router from '@/router'
import emailIcon from '@/assets/icons/Mail.png'
import lockIcon from '@/assets/icons/Lock.png'
import { postData } from '@/services/api'
import { ref } from 'vue'
import type { User, LoginResponse } from '@/Interfaces/Users'
import { useNotificationStore } from '@/stores/notificationStore'
import { useAuthStore } from '@/stores/authStore'

const email = ref('')
const password = ref('')
const user = ref<LoginResponse>()
const store = useNotificationStore()
const auth = useAuthStore()
const error = ref<string | null>(null)

const handleLogin = async () => {
  try {
    const params = {
      identity: email.value,
      password: password.value,
    }
    user.value = await postData<LoginResponse>('/users/auth-with-password', params)
    auth.setToken(user.value.token)
    localStorage.setItem('permission_id', user.value.record.permissions_id)
    store.showSuccess('Prisijungti pavyko')
    router.push('/')
  } catch (err: any) {}
}

function goBack() {
  router.push({ name: 'homePage' })
}
</script>

<style scoped>
.bg-color {
  background-color: #1f3f77;
  height: 100vh;
  position: relative;
}

.back-button {
  position: absolute;
  top: 1rem;
  left: 1rem;
  width: 60px;
  height: 60px;
  border: none;
  border-radius: 50%;
  background-color: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.box-width {
  width: 35%;
  height: 75%;
}
.input {
  background-color: lightgray;
}
.input::placeholder {
  color: black;
}
.form {
  align-items: center;
}
.button {
  background-color: #0054a6;
  width: 280px;
  color: white;
}
.box {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
  max-width: 85%;
  min-width: 350px;
}
.errortext {
  color: red;
  font-size: 13px;
}
</style>

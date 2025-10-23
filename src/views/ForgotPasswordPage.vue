<template>
  <div class="bg-color is-flex is-justify-content-center is-align-items-center">
    <button class="back-button" @click="goBack()">
      <img :src="backArrow" />
    </button>
    <div class="box box-width has-background-white">
      <h1 class="title is-size-2 has-text-centered mt-5 has-text-black">Slaptažodžio priminimas</h1>
      <br />
      <form
        class="is-flex is-flex-direction-column mx-auto form has-text-black"
        @submit.prevent="resetPassword"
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
        <div>
          <br />
          <button class="button mt-5" type="submit">SIŲSTI</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import backArrow from '@/assets/icons/Curved Arrow.png'
import router from '@/router'
import emailIcon from '@/assets/icons/Mail.png'
import { ref } from 'vue'
import { postData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'

const email = ref('')
const error = ref<string | null>(null)
const store = useNotificationStore()

async function resetPassword() {
  try {
    const params = {
      email: email.value,
    }

    await postData('/users/request-password-reset', params)

    store.showSuccess('Priminimo laiškas išsiųstas')
  } catch (err: any) {
    if (!err.response) {
      error.value = err.message
      store.showError(error.value!)
    } else {
      store.showError(err.response.data.message)
    }
  }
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
</style>

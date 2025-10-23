<template>
  <div class="bg-color is-flex is-justify-content-center is-align-items-center">
    <button class="back-button" @click="goBack()">
      <img :src="backArrow" />
    </button>
    <div class="box box-width has-background-white">
      <h1 class="title is-size-2 has-text-centered mt-5 has-text-black">Keisti slaptažodį</h1>
      <br />
      <form
        class="is-flex is-flex-direction-column mx-auto form has-text-black"
        @submit.prevent="changePassword"
      >
        <div>
          <p class="">Naujas slaptažodis:</p>
          <input
            class="input mt-1 has-text-black"
            type="password"
            placeholder="Įveskite nauja slaptažodį..."
            v-model="newPassword"
            :minlength="MIN_LENGTH"
            :maxlength="MAX_LENGTH"
            required
          />
          <p v-if="newPasswordError" class="errortext">{{ newPasswordError }}</p>
          <p class="">Pakartoti slaptažodis:</p>
          <input
            class="input mt-1 has-text-black"
            type="password"
            placeholder="Pakartokite nauja slaptažodį..."
            v-model="passwordConfirm"
            :minlength="MIN_LENGTH"
            :maxlength="MAX_LENGTH"
            required
          />
          <p v-if="passwordConfirmError" class="errortext">{{ passwordConfirmError }}</p>
        </div>
        <div>
          <br />
          <button class="button mt-5" type="submit">KEISTI</button>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup lang="ts">
import backArrow from '@/assets/icons/Curved Arrow.png'
import router from '@/router'
import { ref } from 'vue'
import { patchData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import { getUserIdFromJWT } from '@/composables/permissions'
import { useAuthStore } from '@/stores/authStore'

const newPassword = ref('')
const passwordConfirm = ref('')
const error = ref<string | null>(null)
const store = useNotificationStore()
const MAX_LENGTH = 72
const MIN_LENGTH = 8
const newPasswordError = ref<string | null>(null)
const passwordConfirmError = ref<string | null>(null)
const auth = useAuthStore()

async function changePassword() {
  const userId = getUserIdFromJWT()

  if (!userId) {
    store.showError('Nepavyko gauti naudotojo ID')
    return
  }

  newPasswordError.value = null
  passwordConfirmError.value = null
  error.value = null

  const newPasswords = newPassword.value.trim()
  const passwordsConfirm = passwordConfirm.value.trim()

  if (newPasswords.length <= MIN_LENGTH || passwordsConfirm.length <= MIN_LENGTH) {
    newPasswordError.value = ''
    setTimeout(() => {
      newPasswordError.value = `Slaptažodis turi būti bent ${MIN_LENGTH} simbolių ir negali būti tuščias.`
    }, 10)
    return
  }

  if (newPasswords.length >= MAX_LENGTH || passwordsConfirm.length >= MAX_LENGTH) {
    newPasswordError.value = ''
    setTimeout(() => {
      newPasswordError.value = `Slaptažodis negali viršyti ${MAX_LENGTH} simbolių.`
    }, 10)
    return
  }

  if (newPasswords !== passwordsConfirm) {
    passwordConfirmError.value = ''
    setTimeout(() => {
      passwordConfirmError.value = 'Slaptažodžiai nesutampa.'
    }, 10)
    return
  }

  try {
    const params = {
      password: newPasswords,
      passwordConfirm: passwordsConfirm,
    }

    await patchData(`/users/records/${userId}`, params)
    store.showSuccess('Slaptažodis sėkmingai pakeistas')
    auth.removeToken()
    router.push({ name: 'login' })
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
.errortext {
  color: red;
  font-size: 13px;
}
</style>

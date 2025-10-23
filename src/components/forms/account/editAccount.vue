<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form class="ml-5 mt-5" @submit="editAccount" :validation-schema="schema">
      <div>
        <div class="has-text-black">
          <h1 class="title is-size-4 has-text-black">Redaguoti paskyrą:</h1>
          <p class="top-margin">Vardas:</p>
          <Field
            name="name"
            class="input"
            placeholder="Įveskite vardą..."
            v-model.trim="name"
            type="text"
            :maxlength="MAX_LENGTH"
            onkeypress="return event.charCode < 48 || event.charCode > 57"
          />
          <ErrorMessage class="errortext ml-3" name="name" />

          <p class="mt-5">Elektroninis paštas</p>
          <Field
            name="email"
            class="input"
            placeholder="Įveskite el.paštą..."
            :style="{
              backgroundImage: `url(${emailIcon})`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '10px center',
              backgroundSize: '18px 18px',
              paddingLeft: '35px',
            }"
            v-model.trim="email"
            :maxlength="MAX_LENGTH"
          />
          <ErrorMessage class="errortext ml-3" name="email" />
          <div class="is-flex photo-input">
            <input
              id="upload-image"
              name="upload-image"
              type="file"
              accept="image/*"
              @change="handleFileChange"
            />
            <label for="upload-image" class="button photo-button has-text-white mt-4">
              ĮKELTI NUOTRAUKA
            </label>
            <p class="ml-4">
              {{ photoStatus }}
            </p>
          </div>
        </div>
      </div>

      <button type="submit" class="has-text-white button submit-button ml-5">ATNAUJINTI</button>
    </Form>
  </div>
</template>
<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
import emailIcon from '@/assets/icons/Mail.png'
import { patchData } from '@/services/api'
import { ref, watch } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import type { User } from '@/Interfaces/Users'
import * as yup from 'yup'
import { Field, Form, ErrorMessage } from 'vee-validate'
const name = ref('')
const email = ref('')
const MIN_LENGTH = 2
const MAX_LENGTH = 40
const store = useNotificationStore()
const photoFile = ref<File | null>(null)
const photoStatus = ref('Nėra nuotraukos')
const photoUrl = ref<string | null>(null)
const emit = defineEmits(['close', 'edited'])
const letters = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s']+$/
const props = defineProps<{
  userId: string
  user: User
  permission_id: string
}>()

const schema = yup.object({
  email: yup
    .string()
    .required('Elektroninis paštas yra privalomas')
    .email('Elektroninio pašto adresas turi būti galiojantis'),
  name: yup
    .string()
    .required('Vartotojo vardas yra privalomas')
    .min(MIN_LENGTH, `Vartotojo vardas negali būti trumpesnis nei ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Vartotojo vardas negali viršyti ${MAX_LENGTH} simbolių`)
    .trim()
    .matches(letters, 'Vardas gali turėti tik raidės'),
})
function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement

  if (target.files && target.files.length > 0) {
    const file = target.files[0]

    const allowedTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      photoStatus.value = 'Netinkamas formatas (tik PNG, JPG, JPEG, SVG, WEBP)'
      photoFile.value = null
      return
    }

    photoFile.value = file
    photoStatus.value = `Įkelta nuotrauka: ${file.name}`
  } else {
    photoFile.value = null
    photoStatus.value = 'Nėra nuotraukos'
  }
}

watch(
  () => props.user,
  (user) => {
    if (user) {
      name.value = user.username
      email.value = user.email
      photoUrl.value = user.avatar ? `${user.avatar}?t=${new Date().getTime()}` : null
      photoFile.value = null
      photoStatus.value = photoUrl.value
        ? `Dabartine nuotrauka: ${photoUrl.value}`
        : 'Nėra nuotraukos'
    }
  },
  { immediate: true },
)

const errorKeys: Record<string, string> = {
  validation_invalid_username: 'Vartotojo vardas yra netinkamas arba užimtas',
  validation_invalid_email: 'Elektronins paštas yra netinkamas arba užimtas',
  validation_match_invalid: 'Turi būti tinkamo formato',
}

function translateError(key: string) {
  return errorKeys[key] || key
}

async function editAccount() {
  try {
    if (props.user?.username === 'admin') {
      const formData = new FormData()
      formData.append('username', name.value)
      formData.append('email', email.value)
      if (photoFile.value) {
        formData.append('avatar', photoFile.value)
      }

      await patchData(`users/records/${props.userId}`, formData)
      store.showSuccess('Adminas sekmingai redaguotas')
      emit('close')
      emit('edited')
    } else {
      store.showError('Tik adminas gali redaguoti paskyrą')
    }
  } catch (err: any) {
    if (err.response?.data) {
      const errors = err?.response?.data?.data
      if (errors.email?.message) {
        store.showError(translateError(errors?.email?.code))
      }
      if (errors.username?.message) {
        store.showError(translateError(errors?.username?.code))
      }
      if (err.response.data.code === 404) {
        store.showError('Paskyros redaguoti nepavyko')
      }
    }
  }
}
</script>
<style scoped>
.back-button {
  top: 1rem;
  left: 1rem;
  width: 50px;
  height: 50px;
  border: none;
  border-radius: 50%;
  background-color: #0054a6 !important;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.input {
  background-color: lightgray !important;
  width: 450px !important;
  border-width: 0px !important;
  color: black !important;
  height: 50px !important;
}
.input::placeholder {
  color: rgb(78, 78, 78) !important;
}
.submit-button {
  align-self: flex-end;
  background-color: #0054a6 !important;
  height: 40px !important;
  min-width: 260px;
  width: 280px;
  border-width: 0px !important;
  margin-top: 100px;
}
.photo-button {
  background-color: #0054a6 !important;
  height: 50px !important;
  width: 200px;
  border-width: 0px !important;
}
#upload-image {
  display: none;
}
.photo-input {
  width: 600px;
}
.errortext {
  color: red;
  font-size: 12px;
}
</style>

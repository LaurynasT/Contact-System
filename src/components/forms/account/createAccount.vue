<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form class="is-flex ml-5 top-margin" @submit="createAccount" :validation-schema="schema">
      <div>
        <div class="has-text-black">
          <h1 class="title is-size-4 has-text-black">Pridėti naują admin paskyrą:</h1>
          <p class="mt-3">Vardas:</p>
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
            v-model="email"
            @keydown.space.prevent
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
      <div class="checkbox ml-6 has-text-black">
        <h1><strong class="has-text-black is-size-4">Administracinės teisės:</strong></h1>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="canEditCreateContacts" />
            Redaguoti ir kurti kontaktus
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="deleteContacts" />
            Trinti kontaktus
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="canEditCreateCompanies" />
            Redaguoti ir kurti įmones
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="deleteCompanies" />
            Trinti įmones
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="canEditCreateOffices" />
            Redaguoti ir kurti ofisus
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="deleteOffices" />
            Trinti ofisus
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="canEditCreateStructure" />
            Redaguoti ir kurti struktūras
          </label>
        </div>

        <div class="field mt-5">
          <label class="checkbox">
            <input type="checkbox" v-model="deleteStructure" />
            Trinti struktūras
          </label>
        </div>
      </div>
      <button type="submit" class="has-text-white button submit-button ml-5">PRIDĖTI</button>
    </Form>
  </div>
</template>
<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
import emailIcon from '@/assets/icons/Mail.png'
import { deleteData, postData } from '@/services/api'
import { ref } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import type { User } from '@/Interfaces/Users'
import type { Permission } from '@/Interfaces/Permissions'
import passwordModal from './passwordModal.vue'
import * as yup from 'yup'
import { Field, Form, ErrorMessage } from 'vee-validate'

const name = ref('')
const email = ref('')
const canEditCreateContacts = ref(false)
const deleteContacts = ref(false)
const canEditCreateCompanies = ref(false)
const deleteCompanies = ref(false)
const canEditCreateOffices = ref(false)
const deleteOffices = ref(false)
const canEditCreateStructure = ref(false)
const deleteStructure = ref(false)
const MIN_LENGTH = 2
const MAX_LENGTH = 40
const store = useNotificationStore()
const photoFile = ref<File | null>(null)
const photoStatus = ref('Nėra nuotraukos')
const photoUrl = ref<string | null>(null)
const permissions = ref<Permission | null>(null)
const letters = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s']+$/

const emit = defineEmits(['close', 'created'])
const props = defineProps<{
  userId: string
  user: User
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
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

function generatePassword(length = 8): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const numbers = '0123456789'
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?'

  const allChars = (lowercase + uppercase + numbers + symbols).split('')

  if (length > allChars.length) {
    throw new Error('Slaptažodžio ilgis viršija unikalių galimų simbolių skaičių')
  }

  const shuffle = allChars.sort(() => 0.5 - Math.random())
  const password = shuffle.slice(0, length).join('')

  return password
}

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

const errorKeys: Record<string, string> = {
  validation_invalid_username: 'Vartotojo vardas yra netinkamas arba užimtas',
  validation_invalid_email: 'Elektronins paštas yra netinkamas arba užimtas',
  validation_match_invalid: 'Turi būti tinkamo formato',
}

function translateError(key: string) {
  return errorKeys[key] || key
}

async function createAccount() {
  try {
    const permissionPayload = {
      edit_employees: canEditCreateContacts.value,
      delete_employees: deleteContacts.value,
      edit_companies: canEditCreateCompanies.value,
      delete_companies: deleteCompanies.value,
      edit_offices: canEditCreateOffices.value,
      delete_offices: deleteOffices.value,
      edit_structure: canEditCreateStructure.value,
      delete_structure: deleteStructure.value,
      read_permissions: true,
    }
    const password = generatePassword(12)
    permissions.value = await postData<Permission>('user_permissions/records', permissionPayload)

    const formData = new FormData()
    formData.append('username', name.value)
    formData.append('email', email.value)
    formData.append('permissions_id', permissions.value.id)
    formData.append('password', password)
    formData.append('passwordConfirm', password)
    if (photoFile.value) {
      formData.append('avatar', photoFile.value)
    }

    await postData(`users/records`, formData)

    props.openModal(
      passwordModal,
      {
        password,
        onClose: () => {
          store.showSuccess('Adminas sekmingai sukurtas')

          emit('close')
        },
      },
      'modal-small',
    )
    emit('created')
  } catch (err: any) {
    if (permissions.value?.id) {
      await deleteData(`user_permissions/records/${permissions.value.id}`)
    }
    if (err.response?.data) {
      const errors = err?.response?.data?.data
      if (errors.email?.message) {
        store.showError(translateError(errors?.email?.code))
      }
      if (errors.username?.message) {
        store.showError(translateError(errors?.username?.code))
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
  margin-top: 600px !important;
}
.photo-button {
  background-color: #0054a6 !important;
  height: 30px !important;
  min-width: 350px;
  width: 350px;
  border-width: 0px !important;
}
.select {
  width: 400px !important;
  height: 50px !important;
  border: 0px;
}
.top-margin {
  margin-top: 100px;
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

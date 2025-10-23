<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form
      class="is-flex is-flex-direction-column ml-5 top-margin"
      @submit="createCompany"
      :validation-schema="schema"
    >
      <div>
        <h1 class="title is-size-4 has-text-black mt-6">Pridėkite naują įmonę:</h1>
        <p class="mt-3 has-text-black mt-6">Įmonęs pavadinimas:</p>
        <Field
          name="name"
          class="input"
          placeholder="Įveskite įmonės pavadinimą..."
          v-model.trim="name"
          type="text"
          :maxlength="MAX_LENGTH"
        />
        <ErrorMessage name="name" class="errortext ml-4" />
      </div>
      <div>
        <button type="submit" class="has-text-white button submit-button mt-6">PRIDĖTI</button>
      </div>
    </Form>
  </div>
</template>
<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
import { postData } from '@/services/api'
import { ref } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import { Field, Form, ErrorMessage } from 'vee-validate'
import * as yup from 'yup'

const name = ref('')
const MIN_LENGTH = 2
const MAX_LENGTH = 40
const store = useNotificationStore()

const schema = yup.object({
  name: yup
    .string()
    .required('Pavadinimas yra privalomas')
    .min(MIN_LENGTH, `Pavadinimas turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Pavadinimas negali viršyti ${MAX_LENGTH} simbolių`)
    .trim()
    .matches(/^[a-zA-Z0-9\s]*$/, 'Neleistini simboliai: ! @ # $ % ^ & * ( ) ir pan.'),
})

const emit = defineEmits(['close', 'created'])

const errorKeys: Record<string, string> = {
  validation_not_unique: 'Pavadinimas turi būti unikalus',
}

function translateError(key: string) {
  return errorKeys[key] || key
}

async function createCompany() {
  try {
    const params = {
      name: name.value,
    }
    await postData(`companies/records/`, params)
    store.showSuccess('Įmonė sekmingai sukurta')
    emit('close')
    emit('created')
  } catch (err: any) {
    const errors = err?.response?.data?.data
    if (errors) {
      if (errors.name?.message) {
        store.showError(translateError(errors?.name?.code))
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
  background-color: #0054a6 !important;
  height: 40px !important;
  min-width: 260px;
  width: 280px;
  border-width: 0px !important;
}
.errortext {
  color: red;
  font-size: 14px;
}
</style>

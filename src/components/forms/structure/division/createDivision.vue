<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form class="ml-5 top-margin" @submit="createDivision" :validation-schema="schema">
      <div>
        <div class="is-flex">
          <div class="has-text-black mr-5">
            <h1 class="title is-size-4 has-text-black">Pridėkite naują padalinį:</h1>
            <p class="mt-3">Pavadinimas:</p>
            <ErrorMessage name="name" class="errortext ml-2" />
            <Field
              name="name"
              class="input"
              placeholder="Įveskite padalinio pavadinimą..."
              v-model.trim="name"
              :maxlength="MAX_LENGTH"
            />
          </div>
          <Field name="officeIds" v-model="selectedOfficeIds" v-slot="{ field }">
            <div class="ml-5 mt-5">
              <p class="has-text-weight-bold has-text-black">Ofisai:</p>
              <div class="div-scroll">
                <div
                  v-for="office in offices"
                  :key="office.id"
                  class="office-item is-ellipsis"
                  :class="{ active: field.value.includes(office.id) }"
                  @click="toggleSelection(field, office.id)"
                >
                  {{ office.name }}
                </div>
              </div>
              <ErrorMessage name="officeIds" class="errortext" />
            </div>
          </Field>
        </div>
        <button type="submit" class="has-text-white button submit-button ml-5 mt-6">PRIDĖTI</button>
      </div>
    </Form>
  </div>
</template>
<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
import { fetchData, postData } from '@/services/api'
import { onMounted, ref } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Office } from '@/Interfaces/Offices'
import type { Data } from '@/Interfaces/Data'
import type { Structure } from '@/Interfaces/Structures'
import { ErrorMessage, Field, Form } from 'vee-validate'
import * as yup from 'yup'
const name = ref('')
const MIN_LENGTH = 2
const MAX_LENGTH = 40
const store = useNotificationStore()
const offices = ref<Office[]>([])
const selectedOfficeIds = ref<string[]>([])
const divisionsResponse = ref<Structure>()
const letters = /^[0-9A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s.',-]+$/

const emit = defineEmits(['close'])

const props = defineProps<{
  onCreated?: () => void
}>()

function toggleSelection(field: any, id: string) {
  const index = field.value.indexOf(id)
  if (index > -1) {
    field.value.splice(index, 1)
  } else {
    field.value.push(id)
  }
}

const schema = yup.object({
  name: yup
    .string()
    .required('Pavadinimas yra privalomas')
    .trim()
    .min(MIN_LENGTH, `Pavadinimas turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Pavadinimas turi būti nors ${MAX_LENGTH} simbolių`)
    .matches(letters, 'Pavadinimas negali simbolių kaip ! @ # $ % ^ & * ( ) ir pan.'),
  officeIds: yup
    .array()
    .of(yup.string())
    .min(1, 'Pasirinkite bent vieną ofisa')
    .required('Pasirinkite bent vieną ofisa'),
})

async function loadOffices() {
  try {
    const response = await fetchData<Data<Office>>('/offices/records')
    offices.value = response.items
  } catch (err: any) {}
}

const errorKeys: Record<string, string> = {
  validation_not_unique: 'Pavadinimas turi būti unikalus',
}

function translateError(key: string) {
  return errorKeys[key] || key
}
async function createDivision() {
  try {
    const params = {
      name: name.value,
    }

    const divisionResponse = await postData<Office>(`divisions/records`, params)
    divisionsResponse.value = divisionResponse

    for (const officeId of selectedOfficeIds.value) {
      await postData('offices_divisions/records', {
        office_id: officeId,
        division_id: divisionResponse.id,
      })
    }

    store.showSuccess('Padalinis sekmingai sukurtas')
    props.onCreated?.()
    emit('close')
  } catch (err: any) {
    if (err.response?.data) {
      const errors = err?.response?.data?.data
      if (errors.name?.message) {
        store.showError(translateError(errors?.name?.code))
      }
    }
  }
}

onMounted(() => {
  loadOffices()
})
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
  float: right;
}
.top-margin {
  margin-top: 100px;
}
.left-margin {
  margin-left: 7rem;
}
.office-item {
  margin-top: 0.5rem;
  padding: 0.75rem;
  width: 300px;
  text-align: center;
  background-color: lightgray;
  color: black;
  cursor: pointer;
  transition: background-color 0.2s ease;
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);
}
.office-item.active {
  background-color: #0054a6;
  color: white;
}
.div-scroll {
  max-height: 475px;
  overflow: hidden;
}
.div-scroll:hover {
  overflow-y: scroll;
}
.errortext {
  color: red;
  font-size: 12px;
  margin-top: 4px !important;
}
.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 350px;
}
</style>

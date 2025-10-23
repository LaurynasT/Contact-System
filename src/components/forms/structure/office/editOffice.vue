<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form class="ml-5 top-margin" @submit="editOffice" :validation-schema="schema">
      <div>
        <div class="is-flex">
          <div class="has-text-black mr-5">
            <h1 class="title is-size-4 has-text-black">Redaguoti naują ofisą:</h1>
            <p class="mt-3">Pavadinimas:</p>
            <Field
              name="name"
              class="input"
              placeholder="Įveskite ofiso pavadinimą..."
              v-model.trim="name"
              :maxlength="MAX_LENGTH"
            />
            <ErrorMessage name="name" class="errortext ml-4" />
            <p class="mt-3">Gatvė:</p>
            <Field
              name="street"
              class="input"
              placeholder="Įveskite ofiso gatvė..."
              v-model.trim="street"
              :maxlength="MAX_LENGTH"
            />
            <ErrorMessage name="street" class="errortext ml-4" />
            <p class="mt-3">Pastato numeris:</p>
            <Field
              name="number"
              class="input"
              placeholder="Įveskite pastato numerį..."
              v-model.trim="streetnumber"
              :maxlength="MAX_LENGTH"
            />
            <ErrorMessage name="number" class="errortext ml-4" />
            <p class="mt-3">Miestas:</p>
            <Field
              name="city"
              class="input"
              placeholder="Įveskite miestą..."
              v-model.trim="city"
              :maxlength="MAX_LENGTH"
            />
            <ErrorMessage name="city" class="errortext ml-4" />
            <p class="mt-5">Šalis:</p>
            <Field
              name="country"
              class="input"
              placeholder="Įveskite šalį..."
              v-model.trim="country"
              :maxlength="MAX_LENGTH"
            />
            <ErrorMessage name="country" class="errortext ml-4" />
          </div>
          <Field name="companyIds" v-model="selectedCompanyIds" v-slot="{ field }">
            <div class="ml-5 mt-5">
              <p class="has-text-weight-bold has-text-black">Įmonės:</p>
              <div class="div-scroll">
                <div
                  v-for="company in companies"
                  :key="company.id"
                  class="company-item is-ellipsis"
                  :class="{ active: field.value.includes(company.id) }"
                  @click="toggleSelection(field, company.id)"
                >
                  {{ company.name }}
                </div>
              </div>
              <ErrorMessage name="companyIds" class="errortext" />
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
import { fetchData, patchData, postData, deleteData } from '@/services/api'
import { onMounted, ref, watch } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Office } from '@/Interfaces/Offices'
import type { Structure } from '@/Interfaces/Structures'
import type { Data } from '@/Interfaces/Data'
import type { CompaniesOffices } from '@/Interfaces/CompaniesOffices'
import { ErrorMessage, Field, Form } from 'vee-validate'
import * as yup from 'yup'

const name = ref('')
const street = ref('')
const streetnumber = ref('')
const city = ref('')
const country = ref('')
const MIN_LENGTH = 1
const MAX_LENGTH = 40
const store = useNotificationStore()
const companies = ref<Structure[]>([])
const selectedCompanyIds = ref<string[]>([])
const officeResponse = ref<Office>()
const letters = /^[0-9A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s.',-]+$/
const streetNumber = /^[0-9a-zA-Z\s\-\/]*$/
const noNumbers = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s.',-]+$/

const emit = defineEmits(['close', 'edited'])

const props = defineProps<{
  officeId: string
  office: Office
}>()

function toggleSelection(field: any, id: string) {
  const index = field.value.indexOf(id)
  if (index > -1) {
    field.value.splice(index, 1)
  } else {
    field.value.push(id)
  }

  selectedCompanyIds.value = [...field.value]
}

const schema = yup.object({
  name: yup
    .string()
    .required('Pavadinimas yra privalomas')
    .trim()
    .min(MIN_LENGTH, `Pavadinimas turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Pavadinimas turi būti nors ${MAX_LENGTH} simbolių`)
    .matches(letters, 'Pavadinimas negali simbolių kaip ! @ # $ % ^ & * ( ) ir pan.'),
  street: yup
    .string()
    .required('Gatvė yra privaloma')
    .trim()
    .min(MIN_LENGTH, `Gatvė turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Gatvė turi būti nors ${MAX_LENGTH} simbolių`)
    .matches(letters, 'Gatvė negali turėti simbolių kaip ! @ # $ % ^ & * ( ) ir pan.'),
  number: yup
    .string()
    .required('Namo numeris yra privalomas')
    .min(MIN_LENGTH, `Namo numeris turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Namo numeris turi būti ne ilgesnis nei ${MAX_LENGTH} simbolių`)
    .matches(streetNumber, 'Neleistini simboliai: ! @ # $ % ^ & * ( ) ir pan.')
    .trim(),
  city: yup
    .string()
    .required('Miestas yra privalomas')
    .trim()
    .min(MIN_LENGTH, `Miestas turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Miestas turi būti nors ${MAX_LENGTH} simbolių`)
    .matches(
      noNumbers,
      'Miestas negali turėti skaičiu ir simbolių kaip ! @ # $ % ^ & * ( ) ir pan.',
    ),
  country: yup
    .string()
    .required('Šalis yra privaloma')
    .trim()
    .min(MIN_LENGTH, `Šalis turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Šalis turi būti nors ${MAX_LENGTH} simbolių`)
    .matches(noNumbers, 'Šalis negali turėti skaičiu ir simbolių kaip ! @ # $ % ^ & * ( ) ir pan.'),
  companyIds: yup
    .array()
    .of(yup.string())
    .min(1, 'Pasirinkite bent vieną įmonę')
    .required('Pasirinkite bent vieną įmonę'),
})

watch(
  () => props.office,
  (office) => {
    if (office) {
      name.value = office.name
      street.value = office.street
      streetnumber.value = office.street_number
      city.value = office.city
      country.value = office.country
    }
  },
  { immediate: true },
)

async function loadCompanies() {
  try {
    const response = await fetchData<Data<Structure>>('/companies/records')
    companies.value = response.items

    const relationRes = await fetchData<Data<CompaniesOffices>>(
      '/companies_offices/records',
      undefined,
      {
        filter: `(office_id="${props.office.id}")`,
      },
    )

    selectedCompanyIds.value = relationRes.items.map((relation) => relation.company_id)
  } catch (err: any) {}
}

const errorKeys: Record<string, string> = {
  validation_not_unique: 'Pavadinimas turi būti unikalus',
}

function translateError(key: string) {
  return errorKeys[key] || key
}

async function editOffice() {
  try {
    const params = {
      name: name.value,
      street: street.value,
      street_number: streetnumber.value,
      city: city.value,
      country: country.value,
    }

    const response = await patchData<Office>(`offices/records/${props.officeId}`, params)
    officeResponse.value = response

    const existingRelations = await fetchData<Data<CompaniesOffices>>(
      '/companies_offices/records',
      undefined,
      {
        filter: `(office_id="${props.officeId}")`,
      },
    )

    const currentCompanyIds = new Set(selectedCompanyIds.value)
    const existingCompanyIds = new Set(existingRelations.items.map((rel) => rel.company_id))

    const deleteExisting = existingRelations.items.filter(
      (rel) => !currentCompanyIds.has(rel.company_id),
    )
    const addSelected = selectedCompanyIds.value.filter((id) => !existingCompanyIds.has(id))

    for (const del of deleteExisting) {
      await deleteData(`/companies_offices/records/${del.id}`)
    }

    for (const companyId of addSelected) {
      await postData('companies_offices/records', {
        company_id: companyId,
        office_id: officeResponse.value.id,
      })
    }

    store.showSuccess('Ofisas sėkmingai redaguotas')
    emit('close')
    emit('edited')
  } catch (err: any) {
    if (err.response?.data) {
      const errors = err?.response?.data?.data
      if (errors.name?.message) {
        store.showError(translateError(errors?.name?.code))
      } else err.response.data.code === 404
      {
        store.showError('Ofiso redaguoti nepavyko')
      }
    }
  }
}

onMounted(() => {
  loadCompanies()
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
.company-item {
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
.company-item.active {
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

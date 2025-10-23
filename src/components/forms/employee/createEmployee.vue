<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form class="is-flex ml-5 top-margin" @submit="createEmployee" :validation-schema="schema">
      <div>
        <div class="has-text-black">
          <h1 class="title is-size-4 has-text-black">Pridėti kontaktą:</h1>
          <p class="mt-3">Vardas:</p>
          <Field
            name="name"
            class="input"
            placeholder="Įveskite vardą..."
            v-model.trim="name"
            type="text"
            onkeypress="return event.charCode < 48 || event.charCode > 57"
            :maxlength="MAX_LENGTH"
          />
          <ErrorMessage class="errortext" name="name" />
          <p class="mt-3">Pavardė:</p>
          <Field
            name="surname"
            class="input"
            placeholder="Įveskite pavardę..."
            v-model.trim="surname"
            type="text"
            onkeypress="return event.charCode < 48 || event.charCode > 57"
            :maxlength="MAX_LENGTH"
          />
          <ErrorMessage class="errortext" name="surname" />
          <p class="mt-3">Pozicija:</p>
          <Field
            name="position"
            class="input"
            placeholder="Įveskite poziciją..."
            v-model.trim="position"
            type="text"
            onkeypress="return event.charCode < 48 || event.charCode > 57"
            :maxlength="MAX_LENGTH"
          />
          <ErrorMessage class="errortext" name="position" />
        </div>
        <div class="has-text-black mt-5">
          <h1 class="is-size-5 has-text-black">Kontakinė informacija:</h1>
          <p class="mt-5">Elektroninis paštas</p>
          <Field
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
            name="email"
            :maxlength="MAX_LENGTH"
          />
          <ErrorMessage class="errortext" name="email" />
          <p class="mt-3">Telefono numeris:</p>
          <Field
            class="input"
            type="tel"
            placeholder="Įveskite telefono numerį..."
            :style="{
              backgroundImage: `url(${callIcon})`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '10px center',
              backgroundSize: '18px 18px',
              paddingLeft: '35px',
            }"
            v-model.trim="number"
            name="number"
            onkeypress="return event.charCode >= 48 && event.charCode <= 57"
            :maxlength="MAX_LENGTH"
          />
          <ErrorMessage class="errortext" name="number" />
        </div>
      </div>
      <div class="ml-6 has-text-black column">
        <h1 class="is-size-5 has-text-black">Įmonės detalės:</h1>
        <p class="mt-5">Įmonė</p>
        <Field name="company_id" as="select" v-model="company_id" class="select mt-4">
          <option value="">Pasirinkite įmonę...</option>
          <option v-for="company in companies" :key="company.id" :value="company.id">
            {{ company.name.length > 30 ? company.name.slice(0, 50) + '…' : company.name }}
          </option>
        </Field>
        <ErrorMessage class="errortext ml-4" name="company_id" />
        <p class="mt-4">Ofisas:</p>
        <Field name="office_id" v-model="office_id" class="select" as="select">
          <option value="">Pasirinkite ofisą...</option>
          <option
            v-for="office in companiesOffices"
            :key="office.expand?.office_id.id"
            :value="office.expand?.office_id.id"
          >
            {{
              office?.expand?.office_id?.name?.length! > 50
                ? office.expand?.office_id.name.slice(0, 50) + '…'
                : office.expand?.office_id.name
            }}
          </option>
        </Field>
        <ErrorMessage class="errortext ml-4" name="office_id" />
        <p class="mt-4">Padalinys:</p>
        <Field name="division_id" class="select" v-model="division_id" as="select">
          <option value="">Pasirinkite padalinį...</option>
          <option
            v-for="division in divisions"
            :key="division.expand?.division_id.id"
            :value="division.expand?.division_id.id"
          >
            {{
              division.expand?.division_id.name.length! > 30
                ? division.expand?.division_id.name.slice(0, 50) + '…'
                : division.expand?.division_id.name
            }}
          </option>
        </Field>
        <ErrorMessage class="errortext ml-4" name="division_id" />
        <p class="mt-4">Skyrius:</p>
        <Field name="department_id" class="select" v-model="department_id" as="select">
          <option value="">Pasirinkite skyrių...</option>
          <option
            v-for="department in departments"
            :key="department.expand?.department_id.id"
            :value="department.expand?.department_id.id"
          >
            {{
              department.expand?.department_id.name.length! > 30
                ? department.expand?.department_id.name.slice(0, 50) + '…'
                : department.expand?.department_id.name
            }}
          </option>
        </Field>
        <p class="mt-4">Grupė:</p>
        <Field name="group_id" class="select" v-model="groups_id" as="select">
          <option value="">Pasirinkite grupė...</option>
          <option
            v-for="group in departmentsGroups"
            :key="group.expand?.group_id.id"
            :value="group.expand?.group_id.id"
          >
            {{
              group.expand?.group_id.name.length! > 30
                ? group.expand?.group_id.name.slice(0, 50) + '…'
                : group.expand?.group_id.name
            }}
          </option>
        </Field>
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
      <button type="submit" class="has-text-white button submit-button ml-5">PRIDĖTI</button>
    </Form>
  </div>
</template>
<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
import emailIcon from '@/assets/icons/Mail.png'
import callIcon from '@/assets/icons/Call.png'
import { postData, fetchData } from '@/services/api'
import { ref, watch, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Structure } from '@/Interfaces/Structures'
import type { CompaniesOffices } from '@/Interfaces/CompaniesOffices'
import type { Data } from '@/Interfaces/Data'
import type { OfficesDivisions } from '@/Interfaces/OfficesDivisions'
import type { DivisionsDepartments } from '@/Interfaces/DivisionsDepartments'
import type { DepartmentsGroups } from '@/Interfaces/DepartmentsGroups'
import * as yup from 'yup'
import { Field, Form, ErrorMessage } from 'vee-validate'
import type { Contact } from '@/Interfaces/Contacts'

const name = ref('')
const surname = ref('')
const email = ref('')
const position = ref('')
const number = ref('')
const photoFile = ref<File | null>(null)
const photoStatus = ref('Nėra nuotraukos')
const company_id = ref('')
const office_id = ref('')
const division_id = ref('')
const department_id = ref('')
const groups_id = ref('')
const companies = ref<Structure[]>([])
const companiesOffices = ref<CompaniesOffices[]>([])
const divisions = ref<OfficesDivisions[]>([])
const departments = ref<DivisionsDepartments[]>([])
const departmentsGroups = ref<DepartmentsGroups[]>([])
const MIN_LENGTH = 2
const MAX_LENGTH = 40
const store = useNotificationStore()
const emit = defineEmits(['close', 'created'])
const contacts = ref<Contact[]>([])
const letters = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s'-]+$/
const photoError = ref('')

const schema = yup.object({
  email: yup
    .string()
    .required('Elektroninis paštas yra privalomas')
    .email()
    .test('unique-email', 'Šis el. paštas jau naudojamas', function (value) {
      if (!value) return true
      return !contacts.value.some((c) => c.email === value)
    }),
  name: yup
    .string()
    .required('Vardas yra privalomas')
    .min(MIN_LENGTH, `Vardas privalo turėti nors ${MIN_LENGTH} simbolius`)
    .max(MAX_LENGTH, `Vardas negali viršyti ${MAX_LENGTH} simbolių`)
    .trim()
    .matches(letters, 'Vardas gali turėti tik raidės'),
  surname: yup
    .string()
    .required('Pavardė yra privaloma')
    .min(MIN_LENGTH, `Pavardė privalo turėti nors ${MIN_LENGTH} simbolius`)
    .max(MAX_LENGTH, `Pavardė negali viršyti ${MAX_LENGTH} simbolių`)
    .trim()
    .matches(letters, 'Pavardė gali turėti tik raidės'),
  position: yup
    .string()
    .required('Pozicija yra privaloma')
    .min(MIN_LENGTH, `Pozicija privalo turėti nors ${MIN_LENGTH} simbolius`)
    .max(MAX_LENGTH, `Pozicija negali viršyti ${MAX_LENGTH} simbolių`)
    .trim()
    .matches(letters, 'Pozicija gali turėti tik raidės'),
  company_id: yup.string().required('Kompanija yra privaloma'),
  office_id: yup.string().required('Ofisas yra privalomas'),
  division_id: yup.string().required('Divizija yra privaloma'),
  number: yup
    .string()
    .max(MAX_LENGTH)
    .trim()
    .matches(/^\d*$/, 'Telefono numeris gali būti tik skaičiai'),
  photo: yup
    .mixed()
    .test(
      'fileType',
      'Tik .png, .jpg, .jpeg, .svg, .webp formatai yra leidžiami',
      (value: unknown) => {
        if (!value || !(value instanceof File)) return true

        return ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'].includes(value.type)
      },
    ),
})

onMounted(() => {
  fetchCompanies()
  fetchEmployees()
})

watch(company_id, async (newCompanyId) => {
  if (!newCompanyId) {
    office_id.value = ''
    division_id.value = ''
    department_id.value = ''
    groups_id.value = ''
    companiesOffices.value = []
    divisions.value = []
    departments.value = []
    departmentsGroups.value = []
    return
  }
  office_id.value = ''
  division_id.value = ''
  department_id.value = ''
  groups_id.value = ''
  await fetchCompanyOffices(newCompanyId)
})

watch(office_id, async (newOfficeId) => {
  if (!newOfficeId) {
    division_id.value = ''
    department_id.value = ''
    groups_id.value = ''
    divisions.value = []
    departments.value = []
    departmentsGroups.value = []
    return
  }
  division_id.value = ''
  department_id.value = ''
  groups_id.value = ''
  await fetchDivisions(newOfficeId)
})

watch(division_id, async (newDivisionId) => {
  if (!newDivisionId) {
    department_id.value = ''
    groups_id.value = ''
    departments.value = []
    departmentsGroups.value = []
    return
  }
  department_id.value = ''
  groups_id.value = ''
  await fetchDepartments(newDivisionId)
})

watch(department_id, async (newDepartmentId) => {
  if (!newDepartmentId) {
    groups_id.value = ''
    departmentsGroups.value = []
    return
  }
  groups_id.value = ''
  await fetchGroups(newDepartmentId)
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

async function fetchCompanies() {
  try {
    const response = await fetchData<Data<Structure>>('/companies/records')
    companies.value = response.items
  } catch (err: any) {}
}

async function fetchEmployees() {
  try {
    const response = await fetchData<Data<Contact>>('/employees/records')
    contacts.value = response.items
  } catch (err: any) {}
}

async function fetchCompanyOffices(companyId: string) {
  try {
    const response = await fetchData<Data<CompaniesOffices>>(
      '/companies_offices/records',
      undefined,
      {
        filter: `(company_id="${companyId}")`,
        expand: 'office_id',
      },
    )
    companiesOffices.value = response.items
  } catch (err: any) {}
}

async function fetchDivisions(officeId: string) {
  try {
    const response = await fetchData<Data<OfficesDivisions>>(
      '/offices_divisions/records',
      undefined,
      {
        filter: `office_id="${officeId}"`,
        expand: 'division_id',
      },
    )
    divisions.value = response.items
  } catch (err: any) {}
}

async function fetchDepartments(divisionId: string) {
  try {
    const response = await fetchData<Data<DivisionsDepartments>>(
      '/divisions_departments/records',
      undefined,
      {
        filter: `division_id="${divisionId}"`,
        expand: 'department_id',
      },
    )
    departments.value = response.items
  } catch (err: any) {}
}

async function fetchGroups(departmentId: string) {
  try {
    const response = await fetchData<Data<DepartmentsGroups>>(
      '/departments_groups/records',
      undefined,
      {
        filter: `department_id="${departmentId}"`,
        expand: 'group_id',
      },
    )
    departmentsGroups.value = response.items
  } catch (err: any) {}
}

async function createEmployee() {
  photoError.value = ''

  if (photoFile.value) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']
    if (!allowedTypes.includes(photoFile.value.type)) {
      photoError.value = 'Tik .png, .jpg, .jpeg, .svg, .webp formatai yra leidžiami'
      return
    }
  }

  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('surname', surname.value)
    formData.append('position', position.value)
    formData.append('phone_number', number.value)
    formData.append('email', email.value)
    formData.append('company_id', company_id.value)
    formData.append('office_id', office_id.value)
    formData.append('division_id', division_id.value)
    formData.append('department_id', department_id.value)
    formData.append('group_id', groups_id.value)
    if (photoFile.value) {
      formData.append('photo', photoFile.value)
    }

    await postData('employees/records', formData)
    store.showSuccess('Kontaktas sekmingai pridetas')
    emit('close')
    emit('created')
  } catch (err: any) {}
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
  max-width: 400px !important;
  height: 50px !important;
  border: 1px rgb(221, 221, 221) solid;
  background-color: rgb(255, 255, 255) !important;
  box-shadow: 1px 5px 8px #949494;
  text-overflow: ellipsis !important;
}
.option {
  width: 100px;
  text-overflow: ellipsis;
  overflow: hidden;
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
  display: block;
  margin-top: 4px;
  width: 450px;
  word-break: break-word;
}
.is-ellipsis {
  max-width: 200px;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

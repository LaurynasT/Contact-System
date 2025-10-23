<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div>
    <Form class="ml-5 top-margin" @submit="editGroups" :validation-schema="schema">
      <div>
        <div class="is-flex">
          <div class="has-text-black mr-5">
            <h1 class="title is-size-4 has-text-black">Redaguoti naują grupę:</h1>
            <p class="mt-3">Pavadinimas:</p>
            <ErrorMessage name="name" class="errortext ml-2" />
            <Field
              name="name"
              class="input"
              placeholder="Įveskite grupės pavadinimą..."
              v-model.trim="name"
              :maxlength="MAX_LENGTH"
            />
          </div>
          <Field name="departmentIds" v-model="selectedDepartmentsIds" v-slot="{ field }">
            <div class="ml-5 mt-5">
              <p class="has-text-weight-bold has-text-black">Padaliniai:</p>
              <div class="div-scroll">
                <div
                  v-for="department in departments"
                  :key="department.id"
                  class="company-item is-ellipsis"
                  :class="{ active: field.value.includes(department.id) }"
                  @click="toggleSelection(field, department.id)"
                >
                  {{ department.name }}
                </div>
              </div>
              <ErrorMessage name="departmentIds" class="errortext" />
            </div>
          </Field>
        </div>
        <button type="submit" class="has-text-white button submit-button ml-5 mt-6">
          ATNAUJINTI
        </button>
      </div>
    </Form>
  </div>
</template>
<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
import { deleteData, fetchData, patchData, postData } from '@/services/api'
import { onMounted, ref, watch } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Data } from '@/Interfaces/Data'
import type { Structure } from '@/Interfaces/Structures'
import type { DepartmentsGroups } from '@/Interfaces/DepartmentsGroups'
import { ErrorMessage, Field, Form } from 'vee-validate'
import * as yup from 'yup'

const name = ref('')
const MIN_LENGTH = 2
const MAX_LENGTH = 40
const store = useNotificationStore()
const departments = ref<Structure[]>([])
const selectedDepartmentsIds = ref<string[]>([])
const groupsResponse = ref<Structure>()
const emit = defineEmits(['close', 'edited'])
const letters = /^[0-9A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s.',-]+$/

const props = defineProps<{
  groupId: string
  group: Structure
}>()

function toggleSelection(field: any, id: string) {
  const index = field.value.indexOf(id)
  if (index > -1) {
    field.value.splice(index, 1)
  } else {
    field.value.push(id)
  }

  selectedDepartmentsIds.value = [...field.value]
}

const schema = yup.object({
  name: yup
    .string()
    .required('Pavadinimas yra privalomas')
    .trim()
    .min(MIN_LENGTH, `Pavadinimas turi būti nors ${MIN_LENGTH} simbolių`)
    .max(MAX_LENGTH, `Pavadinimas turi būti nors ${MAX_LENGTH} simbolių`)
    .matches(letters, 'Pavadinimas negali simbolių kaip ! @ # $ % ^ & * ( ) ir pan.'),
  departmentIds: yup
    .array()
    .of(yup.string())
    .min(1, 'Pasirinkite bent vieną skyriu')
    .required('Pasirinkite bent vieną skyriu'),
})

watch(
  () => props.group,
  (group) => {
    if (group) {
      name.value = group.name
    }
  },
  { immediate: true },
)

async function loadDepartments() {
  try {
    const response = await fetchData<Data<Structure>>('/departments/records')
    departments.value = response.items

    const relationRes = await fetchData<Data<DepartmentsGroups>>(
      '/departments_groups/records',
      undefined,
      {
        filter: `(group_id="${props.group.id}")`,
      },
    )
    selectedDepartmentsIds.value = relationRes.items.map((relation) => relation.department_id)
  } catch (err: any) {}
}

const errorKeys: Record<string, string> = {
  validation_not_unique: 'Pavadinimas turi būti unikalus',
}

function translateError(key: string) {
  return errorKeys[key] || key
}

async function editGroups() {
  try {
    const params = {
      name: name.value,
    }

    const groupResponse = await patchData<Structure>(`groups/records/${props.groupId}`, params)
    groupsResponse.value = groupResponse

    const existingRelations = await fetchData<Data<DepartmentsGroups>>(
      '/departments_groups/records',
      undefined,
      {
        filter: `(group_id="${props.groupId}")`,
      },
    )

    const currentCompanyIds = new Set(selectedDepartmentsIds.value)
    const existingCompanyIds = new Set(existingRelations.items.map((rel) => rel.department_id))

    const deleteExisting = existingRelations.items.filter(
      (rel) => !currentCompanyIds.has(rel.department_id),
    )
    const addSelected = selectedDepartmentsIds.value.filter((id) => !existingCompanyIds.has(id))

    for (const del of deleteExisting) {
      await deleteData(`/departments_groups/records/${del.id}`)
    }

    for (const department_id of addSelected) {
      await postData('departments_groups/records', {
        department_id: department_id,
        group_id: groupResponse.id,
      })
    }

    store.showSuccess('Grupė sekmingai redaguotas')
    emit('close')
    emit('edited')
  } catch (err: any) {
    if (err.response?.data) {
      const errors = err?.response?.data?.data
      if (errors.name?.message) {
        store.showError(translateError(errors?.name?.code))
      } else err.response.data.code === 404
      {
        store.showError('Grupės redaguoti nepavyko')
      }
    }
  }
}

onMounted(() => {
  loadDepartments()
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

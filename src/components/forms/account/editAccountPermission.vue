<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <form @submit.prevent="editPermissions" class="is-flex" style="flex-direction: column">
    <div class="checkbox ml-6 has-text-black">
      <h1><strong class="has-text-black is-size-4">Redaguoti administracinės teisės:</strong></h1>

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
    <button type="submit" class="has-text-white button submit-button ml-5">ATNAUJINTI</button>
  </form>
</template>
<script setup lang="ts">
import type { User } from '@/Interfaces/Users'
import { patchData } from '@/services/api'
import { onMounted, ref, watch } from 'vue'
import XIcon from '@/assets/icons/XIcon.png'
import { useNotificationStore } from '@/stores/notificationStore'

const canEditCreateContacts = ref(false)
const deleteContacts = ref(false)
const canEditCreateCompanies = ref(false)
const deleteCompanies = ref(false)
const canEditCreateOffices = ref(false)
const deleteOffices = ref(false)
const canEditCreateStructure = ref(false)
const deleteStructure = ref(false)
const store = useNotificationStore()

const props = defineProps<{
  user: User
  permission_id: string
}>()

const emit = defineEmits(['close', 'edited'])

function initializePermissions() {
  const permissions = props.user.expand?.permissions_id
  if (permissions) {
    canEditCreateContacts.value = !!permissions.edit_employees
    deleteContacts.value = !!permissions.delete_employees
    canEditCreateCompanies.value = !!permissions.edit_companies
    deleteCompanies.value = !!permissions.delete_companies
    canEditCreateOffices.value = !!permissions.edit_offices
    deleteOffices.value = !!permissions.delete_offices
    canEditCreateStructure.value = !!permissions.edit_structure
    deleteStructure.value = !!permissions.delete_structure
  }
}
async function editPermissions() {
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
    }
    await patchData(`user_permissions/records/${props.permission_id}`, permissionPayload)
    store.showSuccess('Administratoriaus teisės sekmingai redaguotos')
    emit('close')
    emit('edited')
  } catch (err: any) {
    if (err.response.data.code === 404) {
      store.showError('Teisiu redaguoti nepavyko')
    }
  }
}

onMounted(() => {
  initializePermissions()
})

watch(
  () => props.user,
  () => {
    initializePermissions()
  },
)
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

.submit-button {
  align-self: flex-start;
  background-color: #0054a6 !important;
  height: 40px !important;
  min-width: 260px;
  width: 280px;
  border-width: 0px !important;
  margin-top: 100px;
}

.top-margin {
  margin-top: 100px;
}
</style>

<script setup lang="ts">
import { deleteData, fetchData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Contact } from '@/Interfaces/Contacts'
import type { DepartmentsGroups } from '@/Interfaces/DepartmentsGroups'
import type { Data } from '@/Interfaces/Data'

const store = useNotificationStore()
const props = defineProps<{
  departmentId: string
  department: Contact
}>()
const emit = defineEmits(['close', 'deleted', 'requestPageUpdate'])

async function deleteDepartment() {
  try {
    const relationRes = await fetchData<Data<DepartmentsGroups>>(
      '/departments_groups/records',
      undefined,
      {
        filter: `(department_id="${props.departmentId}")`,
      },
    )
    if (relationRes.items.length > 0) {
      store.showError(`Negalite ištrinti skyriaus, nes skyrius susietas su grupe.`)
      return
    }
    await deleteData(`/departments/records/${props.departmentId}`)
    store.showSuccess('Skyrius sėkmingai ištrintas')
    emit('deleted')
    emit('close')
    emit('requestPageUpdate')
  } catch (err: any) {
    if (err.response) {
      store.showError(`Skyriaus ${props.department.name} ištrinti nepavyko`)
    }
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti skyrių?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p class="is-ellipsis">Skyriaus pavadinimas: {{ department.name }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteDepartment">Taip</button>
  </div>
</template>
<style scoped>
.button-new {
  color: #0054a6;
}
.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 450px;
}
</style>

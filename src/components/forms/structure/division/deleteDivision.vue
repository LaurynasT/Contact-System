<script setup lang="ts">
import { deleteData, fetchData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Structure } from '@/Interfaces/Structures'
import type { Data } from '@/Interfaces/Data'
import type { DivisionsDepartments } from '@/Interfaces/DivisionsDepartments'

const store = useNotificationStore()
const props = defineProps<{
  divisionId: string
  division: Structure
}>()
const emit = defineEmits(['close', 'deleted', 'requestPageUpdate'])

async function deleteDivision() {
  try {
    const relationRes = await fetchData<Data<DivisionsDepartments>>(
      '/divisions_departments/records',
      undefined,
      {
        filter: `(division_id="${props.divisionId}")`,
      },
    )
    if (relationRes.items.length > 0) {
      store.showError(`Negalite ištrinti padalinio, nes padalinys susietas su skyriu.`)
      return
    }
    await deleteData(`/divisions/records/${props.divisionId}`)
    store.showSuccess('Padalinys sėkmingai ištrintas')
    emit('deleted')
    emit('close')
    emit('requestPageUpdate')
  } catch (err: any) {
    if (err.response) {
      store.showError(`Padalinio ${props.division.name} ištrinti nepavyko`)
    }
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti padalinį?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p class="is-ellipsis">Padalinio pavadinimas: {{ division.name }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteDivision">Taip</button>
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

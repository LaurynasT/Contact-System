<script setup lang="ts">
import { deleteData, fetchData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Office } from '@/Interfaces/Offices'
import type { Data } from '@/Interfaces/Data'
import type { OfficesDivisions } from '@/Interfaces/OfficesDivisions'

const store = useNotificationStore()
const props = defineProps<{
  officeId: string
  office: Office
}>()
const emit = defineEmits(['close', 'deleted', 'requestPageUpdate'])

async function deleteOffice() {
  try {
    const relationRes = await fetchData<Data<OfficesDivisions>>(
      '/offices_divisions/records',
      undefined,
      {
        filter: `(office_id="${props.officeId}")`,
      },
    )
    if (relationRes.items.length > 0) {
      store.showError(`Negalite ištrinti ofiso, nes ofisas susietas su padaliniu.`)
      return
    }
    await deleteData(`/offices/records/${props.officeId}`)
    store.showSuccess('Ofisas sėkmingai ištrintas')
    emit('deleted')
    emit('close')
    emit('requestPageUpdate')
  } catch (err: any) {
    if (err.response) {
      store.showError(`Ofiso ${props.office.name} ištrinti nepavyko`)
    }
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti ofisą?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p class="is-ellipsis">Ofiso pavadinimas: {{ office.name }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteOffice">Taip</button>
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
  max-width: 500px;
}
</style>

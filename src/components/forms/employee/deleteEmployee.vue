<script setup lang="ts">
import { deleteData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Contact } from '@/Interfaces/Contacts'

const store = useNotificationStore()
const props = defineProps<{
  contactId: string
  contact: Contact
}>()
const emit = defineEmits(['close', 'deleted', 'requestPageUpdate'])

async function deleteEmployee() {
  try {
    await deleteData(`/employees/records/${props.contactId}`)
    store.showSuccess('Kontaktas sėkmingai ištrintas')
    emit('deleted')
    emit('close')
    emit('requestPageUpdate')
  } catch (err: any) {
    store.showError(`Kontakto ${props.contact.name} ${props.contact.surname} ištrinti nepavyko`)
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti kontaktą?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p class="is-ellipsis">Vardas ir pavardė: {{ contact.name }} {{ contact.surname }}</p>
    <p class="mt-2 is-ellipsis">Pozicija: {{ contact.position }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteEmployee">Taip</button>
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

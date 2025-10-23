<script setup lang="ts">
import { deleteData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Structure } from '@/Interfaces/Structures'

const store = useNotificationStore()
const props = defineProps<{
  groupId: string
  group: Structure
}>()
const emit = defineEmits(['close', 'deleted', 'requestPageUpdate'])

async function deleteGroup() {
  try {
    await deleteData(`/groups/records/${props.groupId}`)
    store.showSuccess('Grupė sėkmingai ištrinta')
    emit('deleted')
    emit('close')
    emit('requestPageUpdate')
  } catch (err: any) {
    if (err.response) {
      store.showError(`Grupės ${props.group.name} ištrinti nepavyko`)
    }
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti grupę?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p class="is-ellipsis">Grupės pavadinimas: {{ group.name }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteGroup">Taip</button>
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

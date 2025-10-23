<script setup lang="ts">
import { deleteData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { User } from '@/Interfaces/Users'

const store = useNotificationStore()
const props = defineProps<{
  user: User
}>()
const emit = defineEmits(['close', 'requestPageUpdate', 'deleted'])

async function deleteUser() {
  try {
    await deleteData(`/user_permissions/records/${props.user.permissions_id}`)
    store.showSuccess('Adminas sekmingai ištrintas')
    emit('close')
    emit('deleted')
    emit('requestPageUpdate')
  } catch (err: any) {
    if (err.response) {
      store.showError(`Paskyros ${props.user.username} ištrinti nepavyko`)
    }
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti paskyrą?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p>Paskyros vardas: {{ user.username }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteUser">Taip</button>
  </div>
</template>
<style scoped>
.button-new {
  color: #0054a6;
}
</style>

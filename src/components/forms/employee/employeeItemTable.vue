<script setup lang="ts">
import type { Contact } from '@/Interfaces/Contacts'
import router from '@/router'
import { useAuthStore } from '@/stores/authStore'
import { usePermissions } from '@/composables/permissions'
import DeleteEmployee from './deleteEmployee.vue'
import EditEmployee from './editEmployee.vue'
import { computed } from 'vue'

const { permissions } = usePermissions()

const auth = useAuthStore()

const props = defineProps<{
  contact: Contact
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

const emit = defineEmits(['refresh', 'check-pagination'])
const noPhoneNumber = computed(() => props.contact?.phone_number || 'Nėra telefono numerio')

function goToContact(contact: Contact) {
  router.push({ name: 'contactDetails', params: { id: contact.id } })
}

function deleteEmployee(id: string) {
  props.openModal(
    DeleteEmployee,
    {
      contactId: id,
      contact: props.contact,
      onDeleted: () => {
        emit('refresh')
      },
      onRequestPageUpdate: () => {
        emit('check-pagination')
      },
    },
    'modal-small',
  )
}
function editEmployee(id: string) {
  props.openModal(
    EditEmployee,
    {
      contactId: id,
      contact: props.contact,
      onEdited: () => {
        emit('refresh')
      },
    },
    'modal-large',
  )
}
</script>

<template>
  <tr @click="goToContact(contact)" class="custom-row">
    <td class="is-ellipsis has-text-black">{{ contact.name }} {{ contact.surname }}</td>
    <td class="is-ellipsis has-text-black">{{ contact.position }}</td>
    <td class="is-ellipsis has-text-black">{{ noPhoneNumber }}</td>
    <td class="is-ellipsis has-text-black">{{ contact.email }}</td>
    <td class="is-ellipsis has-text-black">{{ contact.expand?.office_id?.name }}</td>
    <td>
      <button
        v-if="auth.loggedIn && permissions?.edit_employees"
        class="button edit-button is-rounded px-5"
        @click.stop
        @click="editEmployee(contact.id)"
      >
        Redaguoti
      </button>
    </td>
    <td>
      <button
        v-if="auth.loggedIn && permissions?.delete_employees"
        class="button delete-button is-rounded px-5"
        @click.stop
        @click="deleteEmployee(contact.id)"
      >
        Ištrinti
      </button>
    </td>
  </tr>
</template>
<style scoped>
.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
}

.custom-row {
  background-color: white !important;
  transition: background-color 0.2s ease;
}

.custom-row td {
  background-color: white !important;
  color: black !important;
}

.custom-row:hover td {
  background-color: #f5f5f5 !important;
  color: black !important;
}
.delete-button {
  background-color: #a61a11;
  color: white;
  border: none;
}

.edit-button {
  background-color: #0054a6;
  color: white;
  border: none;
  width: 250px;
}
.custom-row {
  background-color: white !important;
  transition: background-color 0.2s ease;
}

.custom-row td {
  background-color: white !important;
  color: black !important;
}

.custom-row:hover td {
  background-color: #f5f5f5 !important;
  color: black !important;
}
</style>

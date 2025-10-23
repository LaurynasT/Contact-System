<script setup lang="ts">
import type { Office } from '@/Interfaces/Offices'
import { usePermissions } from '@/composables/permissions'
import EditOffice from './editOffice.vue'
import DeleteOffice from './deleteOffice.vue'

const { permissions } = usePermissions()
const emit = defineEmits(['refresh', 'check-pagination'])
const props = defineProps<{
  office: Office
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

function deleteOffice(id: string) {
  props.openModal(
    DeleteOffice,
    {
      officeId: id,
      office: props.office,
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
function editOffice(id: string) {
  props.openModal(
    EditOffice,
    {
      officeId: id,
      office: props.office,
      onEdited: () => {
        emit('refresh')
      },
    },
    'modal-large',
  )
}
</script>
<template>
  <div class="office-row is-flex is-align-items-center mt-2">
    <div class="office-name">
      <p class="is-ellipsis">{{ office.name }}</p>
    </div>
    <div class="office-address">
      <p class="is-ellipsis">
        {{ office.street }} {{ office.street_number }}, {{ office.city }}, {{ office.country }}
      </p>
    </div>
    <div class="buttons">
      <button
        v-if="permissions?.edit_offices"
        class="button edit-button is-rounded px-5"
        @click="editOffice(office.id)"
      >
        Redaguoti
      </button>
      <button
        v-if="permissions?.delete_offices"
        class="button delete-button is-rounded px-5"
        @click="deleteOffice(office.id)"
      >
        Ištrinti
      </button>
    </div>
  </div>
</template>

<style scoped>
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

.button {
  height: 2rem;
  font-weight: 500;
}

.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 350px;
}
.office-row {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.office-name,
.office-address {
  width: 35%;
  max-width: 35%;
}
</style>

<script setup lang="ts">
import type { Structure } from '@/Interfaces/Structures'
import { usePermissions } from '@/composables/permissions'
import DeleteCompany from './deleteCompany.vue'
import EditCompany from './editCompany.vue'

const { permissions } = usePermissions()
const emit = defineEmits(['refresh', 'check-pagination'])

const props = defineProps<{
  company: Structure
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

function deleteCompany(id: string) {
  props.openModal(
    DeleteCompany,
    {
      companyId: id,
      company: props.company,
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
function editCompnay(id: string) {
  props.openModal(
    EditCompany,
    {
      companyId: id,
      company: props.company,
      onEdited: () => {
        emit('refresh')
      },
    },
    'modal-medium',
  )
}
</script>
<template>
  <div
    class="is-flex is-align-items-center is-justify-content-space-between mt-2 has-text-black"
    style="width: 100%"
  >
    <div>
      <p class="is-ellipsis">{{ company.name }}</p>
    </div>
    <div class="buttons">
      <button
        v-if="permissions?.edit_companies"
        class="button edit-button is-rounded px-5"
        @click="editCompnay(company.id)"
      >
        Redaguoti
      </button>
      <button
        v-if="permissions?.delete_companies"
        class="button delete-button is-rounded px-5"
        @click="deleteCompany(company.id)"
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
  max-width: 700px;
}
</style>

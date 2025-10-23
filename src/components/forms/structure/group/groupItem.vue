<script setup lang="ts">
import type { Structure } from '@/Interfaces/Structures'
import { usePermissions } from '@/composables/permissions'
import DeleteGroup from './deleteGroup.vue'
import EditGroup from './editGroup.vue'

const { permissions } = usePermissions()

const props = defineProps<{
  group: Structure
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()
const emit = defineEmits(['refresh', 'check-pagination'])

function deleteGroup(id: string) {
  props.openModal(
    DeleteGroup,
    {
      groupId: id,
      group: props.group,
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
function editGroup(id: string) {
  props.openModal(
    EditGroup,
    {
      groupId: id,
      group: props.group,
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
    class="is-flex is-align-items-center is-justify-content-space-between mt-2"
    style="width: 100%"
  >
    <div>
      <p class="is-ellipsis">{{ group.name }}</p>
    </div>
    <div class="buttons">
      <button
        v-if="permissions?.edit_structure"
        class="button edit-button is-rounded px-5"
        @click="editGroup(group.id)"
      >
        Redaguoti
      </button>
      <button
        v-if="permissions?.delete_structure"
        class="button delete-button is-rounded px-5"
        @click="deleteGroup(group.id)"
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
</style>

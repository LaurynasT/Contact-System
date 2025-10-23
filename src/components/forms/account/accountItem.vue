<script setup lang="ts">
import type { User } from '@/Interfaces/Users'
import deleteAccount from './deleteAccount.vue'
import editAccount from './editAccount.vue'
import editAccountPermission from './editAccountPermission.vue'
import { getUserIdFromJWT } from '@/composables/permissions'
import { computed } from 'vue'

const loggedInUserId = getUserIdFromJWT()

const emit = defineEmits(['refresh', 'check-pagination'])
const props = defineProps<{
  user: User
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

function deleteUser(id: string) {
  props.openModal(
    deleteAccount,
    {
      userId: id,
      user: props.user,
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
function editUser(id: string) {
  props.openModal(
    editAccount,
    {
      userId: id,
      permission_id: props.user.permissions_id,
      user: props.user,
      onEdited: () => {
        emit('refresh')
      },
    },
    'modal-small',
  )
}
function editPermissions(id: string) {
  props.openModal(
    editAccountPermission,
    {
      permission_id: props.user.permissions_id,
      user: props.user,
      onEdited: () => {
        emit('refresh')
      },
    },
    'modal-small',
  )
}

const noName = computed(() => props.user.name || 'User has no name')
const noEmail = computed(() => props.user.email || 'Users email is private')
</script>

<template>
  <div
    v-if="user.id !== loggedInUserId"
    class="user-row is-flex is-align-items-center is-justify-content-space-between mt-2 has-text-black"
  >
    <div class="user-name">
      <p class="is-ellipsis">{{ noName }}</p>
    </div>
    <div class="user-email">
      <p class="is-ellipsis">{{ noEmail }}</p>
    </div>
    <div class="buttons">
      <button class="button edit-button is-rounded px-5" @click="editPermissions(user.id)">
        Keisti leidimus
      </button>
      <button class="button edit-button is-rounded px-5" @click="editUser(user.id)">
        Redaguoti
      </button>
      <button class="button delete-button is-rounded px-5" @click="deleteUser(user.id)">
        Ištrinti
      </button>
    </div>
  </div>
</template>

<style scoped>
.user-row {
  width: 100%;
  display: flex;
  align-items: center;
}

.user-name,
.user-email {
  max-width: 300px;
  width: 30%;
}

.buttons {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  width: 40%;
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
  width: 200px;
}

.button {
  height: 2rem;
  font-weight: 500;
}

.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

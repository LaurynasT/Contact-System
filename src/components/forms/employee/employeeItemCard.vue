<script setup lang="ts">
import type { Contact } from '@/Interfaces/Contacts'
import altSrc from '@/assets/icons/TestAccount.png'
import router from '@/router'
import { computed, ref, watch } from 'vue'
import { IMAGE_URL } from '@/services/api'
import canIcon from '@/assets/icons/Trash.png'
import pencilIcon from '@/assets/icons/Pencil.png'
import { useAuthStore } from '@/stores/authStore'
import { usePermissions } from '@/composables/permissions'
import DeleteEmployee from './deleteEmployee.vue'
import EditEmployee from './editEmployee.vue'

const auth = useAuthStore()
const { permissions } = usePermissions()
const emit = defineEmits(['refresh', 'check-pagination'])
const errorLoading = ref(false)

const noPhoneNumber = computed(() => props.contact?.phone_number || 'Nėra telefono numerio')
const props = defineProps<{
  contact: Contact
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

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

const imgSrc = computed(() => {
  return errorLoading.value
    ? altSrc
    : `${IMAGE_URL}employees/${props.contact.id}/${props.contact.photo}`
})

function onImgError() {
  errorLoading.value = true
}

function goToContact(contact: Contact) {
  router.push({ name: 'contactDetails', params: { id: contact.id } })
}

watch(
  () => props.contact.photo,
  () => {
    errorLoading.value = false
  },
)
</script>

<template>
  <div class="box has-text-black has-background-white border" @click="goToContact(contact)">
    <div>
      <div>
        <div class="is-flex is-align-items-center" style="gap: 1rem">
          <img
            :src="imgSrc"
            alt="Contact photo"
            @error="onImgError"
            style="object-fit: cover"
            class="image is-64x64"
          />
          <div>
            <h1 class="is-ellipsis mt-1">
              <strong class="has-text-black">{{ contact.name }} {{ contact.surname }}</strong>
            </h1>
            <p class="is-ellipsis">Pozicija: {{ contact.position }}</p>
          </div>
        </div>
        <div class="mt-4">
          <p class="is-ellipsis mt-1">Telefono numeris: {{ noPhoneNumber }}</p>
          <p class="is-ellipsis mt-1">El. Paštas: {{ contact.email }}</p>
          <p class="is-ellipsis mt-1">Adresas: {{ contact.expand?.office_id?.name }}</p>
        </div>
      </div>
      <div class="is-flex is-align-items-flex-start mt-5">
        <button
          v-if="auth.loggedIn && permissions?.edit_employees"
          class="back-button-edit"
          @click.stop
          @click="editEmployee(contact.id)"
        >
          <img :src="pencilIcon" />
        </button>
        <button
          v-if="auth.loggedIn && permissions?.delete_employees"
          class="back-button-delete ml-3"
          @click.stop
          @click="deleteEmployee(contact.id)"
        >
          <img :src="canIcon" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 250px;
}
.back-button-edit {
  float: right;
  width: 50px;
  height: 50px;
  border: none;
  border-radius: 50%;
  background-color: #0054a6;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.back-button-delete {
  float: right;
  width: 50px;
  height: 50px;
  border: none;
  border-radius: 50%;
  background-color: #a61a11;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.box {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
  max-width: 85%;
  min-width: 350px;
}
</style>

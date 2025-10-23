<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import Navbar from './components/navigation/navbar.vue'
import Notifications from './components/notifications/notificationList.vue'
import { useAuthStore } from '@/stores/authStore'
import { usePermissions } from './composables/permissions'
import Modal from './components/modal/modal.vue'
import { ref, shallowRef } from 'vue'

const isModalVisible = ref(false)
const modalComponent = shallowRef()
const modalProps = ref({})
const modalSizeName = ref('')

function openModal(component: any, props = {}, modalSize: string) {
  modalComponent.value = component
  modalProps.value = props
  modalSizeName.value = modalSize
  isModalVisible.value = true
}

function closeModal() {
  isModalVisible.value = false
}

const { permissions } = usePermissions()
const auth = useAuthStore()
auth.useAuthState()
</script>

<template>
  <Navbar v-if="!$route.meta.hideNavbar" />
  <Notifications />
  <Modal
    v-if="isModalVisible"
    :component="modalComponent"
    :props="modalProps"
    :modalSize="modalSizeName"
    @close="closeModal"
  />
  <RouterView :open-modal="openModal" :close="closeModal" />
</template>

<style>
html,
body,
#app {
  margin: 0;
  padding: 0;
  background-color: white !important;
}
</style>

<template>
  <div class="notification-container">
    <NotificationItem
      v-for="n in store.list"
      :key="n.id"
      :notification="n"
      :remove="store.remove"
    />
  </div>
</template>

<script setup lang="ts">
import { useNotificationStore } from '@/stores/notificationStore'
import NotificationItem from './notificationItem.vue'

const store = useNotificationStore()
</script>

<style scoped>
.notification-container {
  position: fixed;
  top: 75px;
  right: 5px;
  z-index: 1000;
  width: 300px;
}
</style>

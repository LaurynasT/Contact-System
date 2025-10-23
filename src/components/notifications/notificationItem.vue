<template>
  <div
    class="notification custom-notification"
    :class="notification.type === 'error' ? 'is-danger' : 'is-success'"
    @click="remove(notification.id)"
  >
    {{ notification.message }}
  </div>
</template>

<script setup lang="ts">
defineProps<{
  notification: { id: string; message: string; type: 'error' | 'success' }
  remove: (id: string) => void
}>()
</script>

<style scoped>
.custom-notification {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  min-height: 10px;
  border-left: 15px solid;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  border-radius: 0.2rem;
  background-color: #fff;
  font-weight: 500;
  max-width: 100%;
  word-wrap: break-word;
  word-break: break-all;
  overflow-wrap: break-word;
  padding: 0.5rem 1rem;
  box-sizing: border-box;
  cursor: pointer;
}

.notification.is-danger.custom-notification {
  border-left-color: #a61a11;
  color: #a61a11;
}
.notification.is-success.custom-notification {
  border-left-color: #028d02;
  color: #028d02;
}
</style>

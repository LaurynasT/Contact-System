<template>
  <teleport to="body">
    <div class="modal is-active">
      <div class="modal-background" @click="$emit('close')"></div>
      <div class="modal-content" :class="modalSize">
        <component :is="component" v-bind="props" @close="$emit('close')" />
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
defineProps({
  component: Object,
  props: Object,
  modalSize: String,
})
</script>

<style>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.modal-content {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  max-height: 90vh;
  overflow-y: auto;
  z-index: 10000;
}
.modal-small {
  max-width: 700px !important;
  width: 100% !important;
}

.modal-medium {
  max-width: 1000px !important;
  width: 100% !important;
}
.modal-large {
  max-width: 1500px !important;
  width: 100% !important;
  height: 90%;
}
</style>

<template>
  <div>
    <button class="back-button" @click="$emit('close')"><img :src="XIcon" /></button>
  </div>
  <div class="has-text-black">
    <h2 class="title is-size-3 has-text-black mt-6">Laikinas slaptažodis:</h2>
    <p class="mt-6 mb-6">Laikinas paskyros slaptažodis: {{ password }}</p>
  </div>
</template>

<script setup lang="ts">
import XIcon from '@/assets/icons/XIcon.png'
defineProps<{
  password: string
}>()
</script>
<style scoped>
.back-button {
  top: 1rem;
  left: 1rem;
  width: 50px;
  height: 50px;
  border: none;
  border-radius: 50%;
  background-color: #0054a6 !important;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
</style>

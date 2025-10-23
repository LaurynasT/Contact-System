<template>
  <div class="dropdown is-hoverable">
    <div class="dropdown-trigger">
      <button class="button button-bg-color mb-4">
        <span><img :src="pagPng" /></span>
      </button>
    </div>
    <div class="dropdown-menu" role="menu">
      <div class="dropdown-content">
        <div class="dropdown-items">
          <button class="dropdown-item custom-dropdown" @click="emitItemLimit(5)">5</button>
          <button class="dropdown-item custom-dropdown" @click="emitItemLimit(10)">10</button>
          <button class="dropdown-item custom-dropdown" @click="emitItemLimit(25)">25</button>
          <button class="dropdown-item custom-dropdown" @click="emitItemLimit(50)">50</button>
          <button class="dropdown-item custom-dropdown" @click="emitItemLimit(100)">100</button>
          <button class="dropdown-item custom-dropdown" @click="emitItemLimit('ALL')">ALL</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import pagPng from '@/assets/icons/image.png'

const emit = defineEmits<{
  (e: 'update:itemLimit', value: number): void
}>()

function emitItemLimit(limit: number | string) {
  const parsedLimit = limit === 'ALL' ? 99999 : parseInt(limit as string, 10)
  emit('update:itemLimit', parsedLimit)
}
</script>
<style scoped>
.button-bg-color {
  background-color: #0054a6;
  width: 75px;
  height: 60px;
}
.custom-dropdown {
  background-color: #0054a6;
  color: white;
  border: none;
  width: 40%;
  padding: 4px 8px;
  margin-bottom: 2px;
  border-radius: 4px;
  font-weight: 500;
  font-size: 0.75rem;
  text-align: center;
  box-shadow: none;
}

.custom-dropdown:hover {
  background-color: #0054a6;
}
.dropdown-menu {
  margin-top: 0 !important;
  padding-top: 0 !important;
  top: 100% !important;
  background-color: transparent !important;
  box-shadow: none !important;
}
.dropdown-content {
  background-color: transparent !important;
  box-shadow: none !important;
  margin-top: 0 !important;
  padding-top: 0 !important;
}
</style>

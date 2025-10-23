<template>
  <div>
    <div class="width-search mr-4 mt-2">
      <input
        v-model="search"
        @input="onInput"
        class="input has-background-light search-input has-text-black"
        type="text"
        placeholder="Ieškoti kontakto..."
        :style="{
          backgroundImage: `url(${magnifyIcon})`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '10px center',
          backgroundSize: '18px 18px',
          paddingLeft: '35px',
        }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import magnifyIcon from '@/assets/icons/Search.png'

const emit = defineEmits(['update:search'])
const search = ref('')
let debounceTimeout: ReturnType<typeof setTimeout> | null = null

function onInput() {
  if (debounceTimeout) {
    clearTimeout(debounceTimeout)
  }

  debounceTimeout = setTimeout(() => {
    emit('update:search', search.value)
  }, 500)
}
</script>

<style scoped>
.width-search {
  width: 500px;
}
.input {
  color: black;
  border: none;
}
.input::placeholder {
  color: rgb(83, 83, 83);
}
</style>

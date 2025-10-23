<script lang="ts" setup>
import rightImg from '@/assets/icons/Double Right.png'
import leftImg from '@/assets/icons/Double Left.png'
import { watch } from 'vue'
const props = defineProps<{
  page: number
  totalPages: number | undefined
}>()

const emit = defineEmits(['update:page'])

function nextPage() {
  if (props.page < props.totalPages!) {
    emit('update:page', props.page + 1)
  }
}

function prevPage() {
  if (props.page > 1) {
    emit('update:page', props.page - 1)
  }
}
watch(
  () => props.totalPages,
  (newTotal) => {
    if (props.page > newTotal! && newTotal! > 0) {
      emit('update:page', newTotal)
    }
  },
)
</script>

<template>
  <div class="is-flex is-justify-content-center is-align-items-center mt-4 mb-4">
    <button @click="prevPage" class="button mr-4 button-bg">
      <img :src="leftImg" /> PRAEITAS PUSLAPIS
    </button>
    <span class="has-text-weight-bold is-size-5 has-text-black">{{ page }} / {{ totalPages }}</span>
    <button @click="nextPage" class="button ml-4 button-bg">
      KITAS PUSLAPIS <img :src="rightImg" />
    </button>
  </div>
</template>

<style scoped>
.button-bg {
  background-color: #0054a6;
  color: white;
  width: 250px;
}
</style>

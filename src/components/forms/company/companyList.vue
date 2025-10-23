<script setup lang="ts">
import CompanyItem from './companyItem.vue'
import type { Structure } from '@/Interfaces/Structures'

const props = defineProps<{
  companies: Structure[] | undefined
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()
</script>

<template>
  <div class="box box-width mx-auto mt-6 p-0 has-background-white has-text-black">
    <div
      class="is-flex is-align-items-center is-justify-content-space-between has-background-light header-area has-text-black"
    >
      <h1 class="ml-4 is-size-5">Įmonė</h1>
      <h1 class="mr-4 is-size-5">Veiksmas</h1>
    </div>
    <div class="p-4">
      <CompanyItem
        v-for="company in companies"
        :key="company.id"
        :company="company"
        :openModal="props.openModal"
        @refresh="$emit('refresh')"
        @check-pagination="$emit('check-pagination')"
      />
    </div>
  </div>
</template>

<style scoped>
.box-width {
  width: 85%;
}

.header-area {
  padding: 10px;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  background-color: rgb(206, 205, 205);
}
.box {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
  max-width: 85%;
  min-width: 350px;
}
</style>

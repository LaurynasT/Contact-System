<script setup lang="ts">
import AccountItem from './accountItem.vue'
import type { User } from '@/Interfaces/Users'

const props = defineProps<{
  users: User[] | undefined
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()
</script>

<template>
  <div class="box box-width mx-auto mt-6 p-0 has-background-white">
    <div class="row header-area has-background-light has-text-black">
      <div class="col name">Vardas</div>
      <div class="col email">El. paštas</div>
      <div class="col action">Veiksmas</div>
    </div>
    <div class="p-4">
      <AccountItem
        v-for="user in users"
        :key="user.id"
        :user="user"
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
  padding: 10px 20px;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  background-color: rgb(206, 205, 205);
  font-weight: bold;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.col {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name {
  width: 30%;
}

.email {
  width: 30%;
}

.action {
  width: 40%;
  text-align: right;
}
.box {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
  max-width: 85%;
  min-width: 350px;
}
</style>

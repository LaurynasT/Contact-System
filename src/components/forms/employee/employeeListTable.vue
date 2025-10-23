<script setup lang="ts">
import type { Contact } from '@/Interfaces/Contacts'
import EmployeeItemTable from './employeeItemTable.vue'
import { useAuthStore } from '@/stores/authStore'

const auth = useAuthStore()

const props = defineProps<{
  contacts: Contact[] | undefined
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()
</script>
<template>
  <div class="is-flex is-justify-content-center has-background-white">
    <div class="box table-wrapper has-background-white">
      <table class="table is-fullwidth is-hoverable has-background-white">
        <thead>
          <tr class="has-text-centered">
            <th class="has-text-black">Vardas ir Pavardė</th>
            <th class="has-text-black">Pozicija</th>
            <th class="has-text-black">Telefono numeris</th>
            <th class="has-text-black">Elektroninis paštas</th>
            <th class="has-text-black">Adresas</th>
            <th v-if="auth.loggedIn" class="has-text-black">Veiksmas</th>
            <th v-if="auth.loggedIn"></th>
          </tr>
        </thead>
        <tbody>
          <EmployeeItemTable
            v-for="contact in contacts"
            :key="contact.id"
            :contact="contact"
            :openModal="props.openModal"
            @refresh="$emit('refresh')"
          />
          <EmployeeItemTable
            v-for="contact in contacts"
            :key="contact.id"
            :contact="contact"
            :openModal="props.openModal"
            @refresh="$emit('refresh')"
          />
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.table-wrapper {
  width: 85%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
}
</style>

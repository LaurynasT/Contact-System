<script setup lang="ts">
import { fetchData, deleteData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Contact } from '@/Interfaces/Contacts'
import type { CompaniesOffices } from '@/Interfaces/CompaniesOffices'
import type { Data } from '@/Interfaces/Data'

const store = useNotificationStore()
const props = defineProps<{
  companyId: string
  company: Contact
}>()
const emit = defineEmits(['close', 'deleted', 'requestPageUpdate'])

async function deleteCompany() {
  try {
    const relationRes = await fetchData<Data<CompaniesOffices>>(
      '/companies_offices/records',
      undefined,
      {
        filter: `(company_id="${props.companyId}")`,
      },
    )
    if (relationRes.items.length > 0) {
      store.showError(`Negalite ištrinti, nes įmonė susieta su ofisu.`)
      return
    }
    await deleteData(`/companies/records/${props.companyId}`)
    store.showSuccess('Įmonė sėkmingai ištrinta')
    emit('deleted')
    emit('close')
    emit('requestPageUpdate')
  } catch (err: any) {
    if (err.response) {
      store.showError(`Įmonės ${props.company.name} ištrinti nepavyko`)
    }
  }
}
</script>

<template>
  <div>
    <h1 class="is-size-5 has-text-black">Ar tikrai norite ištrinti įmonę?</h1>
  </div>
  <div class="has-text-black mt-3">
    <p>Įmonės pavadinimas: {{ company.name }}</p>
  </div>
  <div class="is-flex is-justify-content-flex-end mt-5">
    <button class="is-size-4 button-new mr-4" @click="emit('close')">Ne</button>
    <button class="is-size-4 button-new" @click="deleteCompany">Taip</button>
  </div>
</template>
<style scoped>
.button-new {
  color: #0054a6;
}
</style>

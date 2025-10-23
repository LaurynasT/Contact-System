<template>
  <div class="width-contact mx-auto has-text-black">
    <h1 v-if="!notFound && !serverDown" class="is-size-2 has-text-black">
      Detalesnė kontakto informacija:
    </h1>
    <button v-if="!notFound && !serverDown" class="back-button" @click="goBack()">
      <img :src="backArrow" />
    </button>
    <div v-if="notFound" class="section">
      <div class="container">
        <div class="columns is-centered">
          <div class="column is-half has-text-centered">
            <h1 class="title is-4 has-text-black">Kontaktas nerastas</h1>
            <button @click="goBack" class="button mt-4">Grįžti į kontaktus</button>
          </div>
        </div>
      </div>
    </div>
    <DetailedEmployeeItem v-else :employee="employee" />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { fetchData } from '@/services/api'
import type { Contact } from '@/Interfaces/Contacts'
import { onMounted, onUnmounted, ref } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import DetailedEmployeeItem from '@/components/forms/employee/detailedEmployeeItem.vue'
import router from '@/router'
import backArrow from '@/assets/icons/Curved Arrow.png'

const employee = ref<Contact | null>(null)
const store = useNotificationStore()
const route = useRoute()
const id = route.params.id
const error = ref<string | null>(null)
const serverDown = ref(false)
const notFound = ref(false)

let retryIntervalId: ReturnType<typeof setInterval> | null = null

async function loadContact() {
  try {
    employee.value = await fetchData<Contact>(`/employees/records/${id}`, undefined, {
      expand: 'office_id,group_id,department_id,company_id,division_id',
    })

    store.showSuccess('Kontaktas užkrautas')
    error.value = null
    serverDown.value = false

    if (retryIntervalId) {
      clearInterval(retryIntervalId)
      retryIntervalId = null
    }
  } catch (err: any) {
    error.value = err
    const status = err?.response?.status
    if (status === 404 || err.response?.data === null) {
      notFound.value = true
      employee.value = null
      error.value = null
      serverDown.value = false
    } else if (!err.response || (status >= 500 && status < 600)) {
      serverDown.value = true
      if (!retryIntervalId) {
        store.showSuccess('Serveris atsijung. Bandoma iš naujo')
        retryIntervalId = setInterval(() => {
          loadContact()
        }, 5000)
      }
    } else {
      serverDown.value = false
      if (retryIntervalId) {
        clearInterval(retryIntervalId)
        retryIntervalId = null
      }
    }
  }
}

onMounted(() => loadContact())

onUnmounted(() => {
  if (retryIntervalId) {
    clearInterval(retryIntervalId)
  }
})

function goBack() {
  router.push({ name: 'homePage' })
}
</script>
<style>
.width-contact {
  width: 85%;
}
.back-button {
  float: right;
  width: 60px;
  height: 60px;
  border: none;
  border-radius: 50%;
  background-color: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
</style>

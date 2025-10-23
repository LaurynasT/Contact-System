<script setup lang="ts">
import { fetchData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Structure } from '@/Interfaces/Structures'
import { computed, onUnmounted, ref, watch } from 'vue'
import CompanyList from '@/components/forms/company/companyList.vue'
import { useRoute } from 'vue-router'
import Pagination from '@/components/pagination/pagination.vue'
import type { Data } from '@/Interfaces/Data'
import plusIcon from '@/assets/icons/Plus.png'
import CreateCompany from '@/components/forms/company/createCompany.vue'
import { usePermissions } from '@/composables/permissions'

const store = useNotificationStore()
const companies = ref<Data<Structure>>()
const loading = ref(true)
const error = ref<string | null>(null)
const serverDown = ref(false)
const loaded = ref(false)
const page = ref(1)
const itemLimit = 25
const totalPages = ref(1)
const refreshKey = ref(0)
const { permissions } = usePermissions()

const props = defineProps<{
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

let retryIntervalId: ReturnType<typeof setInterval> | null = null

function createCompany() {
  props.openModal(
    CreateCompany,
    {
      onCreated: () => {
        refreshCompany()
      },
    },
    'modal-medium',
  )
}
const route = useRoute()

function onPageChange(newPage: number) {
  page.value = newPage
}
function refreshCompany() {
  refreshKey.value++
}
function handlePaginationCorrection() {
  if (companies.value?.items.length === 1 && page.value > 1) {
    page.value--
  } else {
    refreshCompany()
  }
}

const noItems = computed(() => {
  if (serverDown.value) return 0
  return companies.value?.totalItems || 0
})

async function loadCompanies() {
  if (route.name !== 'companyPage') return

  try {
    const response = await fetchData<Data<Structure>>('/companies/records', undefined, {
      page: page.value,
      perPage: itemLimit,
    })
    if (response.totalPages && page.value > response.totalPages) {
      page.value = response.totalPages
      return
    }
    companies.value = response
    totalPages.value = response.totalPages

    if (!loaded.value) {
      store.showSuccess('Įmonės sėkmingai užkrautos')
      loaded.value = true
    }
    error.value = null
    serverDown.value = false

    if (retryIntervalId) {
      clearInterval(retryIntervalId)
      retryIntervalId = null
    }
  } catch (err: any) {
    error.value = err.message
    serverDown.value = true
    if (!retryIntervalId) {
      store.showError('Serveris atsijunge. Bandoma išnaujo')
      retryIntervalId = setInterval(() => {
        loadCompanies()
      }, 5000)
    }
  } finally {
    loading.value = false
  }
}
watch(
  [page, refreshKey],
  () => {
    loadCompanies()
  },
  { immediate: true },
)
onUnmounted(() => {
  if (retryIntervalId) {
    clearInterval(retryIntervalId)
  }
})
</script>
<template>
  <div class="width-y mx-auto has-text-black">
    <h1 class="is-size-2">Įmonės</h1>
    <div class="is-flex is-flex-direction-column">
      <div v-if="permissions?.edit_companies" class="is-flex">
        <button class="create-button" @click="createCompany()">
          <img :src="plusIcon" />
        </button>
        <p class="mt-2 ml-5 is-size-4">Pridėti naują įmonę</p>
      </div>
      <p class="mt-5">
        Iš viso rasta: <strong class="has-text-black">{{ noItems }} įmonių</strong>
      </p>
    </div>
  </div>
  <div v-if="loading">Loading</div>
  <div v-else>
    <div v-if="serverDown || companies?.items.length === 0 ">
      <div class="section has-text-centered">
        <p class="title is-5 mb-2 has-text-black">Nėra įmonių</p>
      </div>
    </div>
    <div v-else>
      <CompanyList
        :companies="companies?.items"
        :openModal="props.openModal"
        @refresh="refreshCompany"
        @check-pagination="handlePaginationCorrection"
      />
    </div>
    <div v-if="!serverDown && companies?.items.length !== 0">
      <Pagination :page="page" :total-pages="totalPages" @update:page="onPageChange" />
    </div>
  </div>
</template>
<style scoped>
.width-y {
  width: 85%;
}
.create-button {
  width: 50px;
  height: 50px;
  border: none;
  border-radius: 50%;
  background-color: #0054a6;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
</style>

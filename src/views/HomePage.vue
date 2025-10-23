<template>
  <div>
    <div class="mx-auto width-y has-text-black">
      <h1 class="is-size-2 has-text-black">Kontaktų sistema</h1>
      <div class="is-flex">
        <Search @update:search="handleSearch" />
        <paginationDropDown @update:itemLimit="onItemLimitChange" />
        <button @click="toggleView" class="button button-bg-color mb-4 ml-4">
          <img :src="showTable ? listPng : tablePng" />
        </button>
        <button
          v-if="auth.loggedIn && permissions?.edit_employees"
          class="button button-bg-color mb-4 ml-4"
          @click="createEmployee"
        >
          <img :src="plusicon" />
        </button>
      </div>
      <p class="has-text-black">
        Iš viso rasta: <strong class="has-text-black">{{ noItems }} kontaktų</strong>
      </p>
      <ContactFilter @update:filters="onFilterUpdate" :server-down="serverDown" />
    </div>
    <div v-if="loading" class="has-text-black">Loading</div>
    <div v-else>
      <div v-if="serverDown || contacts?.items.length === 0">
        <div class="section has-text-centered">
          <p class="title is-5 mb-2 has-text-black">Nėra kontaktų</p>
        </div>
      </div>
      <div v-else>
        <EmployeeList
          v-if="!showTable"
          :contacts="contacts?.items"
          :openModal="props.openModal"
          @refresh="refreshContacts"
          @check-pagination="handlePaginationCorrection"
        />
        <EmployeeListTable
          v-else
          :contacts="contacts?.items"
          :openModal="props.openModal"
          @refresh="refreshContacts"
          @check-pagination="handlePaginationCorrection"
        />
      </div>
    </div>
    <div v-if="contacts?.items.length !== 0 && !serverDown">
      <Pagination @update:page="onPageChange" :page="page" :total-pages="totalPages" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNotificationStore } from '@/stores/notificationStore'
import { fetchData } from '@/services/api'
import { computed, onUnmounted, ref, watch } from 'vue'
import EmployeeList from '@/components/forms/employee/employeeList.vue'
import EmployeeListTable from '@/components/forms/employee/employeeListTable.vue'
import listPng from '@/assets/icons/Vector.png'
import tablePng from '@/assets/icons/Bullet List.png'
import { useRoute } from 'vue-router'
import Pagination from '@/components/pagination/pagination.vue'
import type { Data } from '@/Interfaces/Data'
import paginationDropDown from '@/components/pagination/paginationDropDown.vue'
import ContactFilter from '@/components/Filters/contactFilter.vue'
import type { Contact } from '@/Interfaces/Contacts'
import type { Filter } from '@/Interfaces/Filter'
import Search from '@/components/search/search.vue'
import plusicon from '@/assets/icons/Plus.png'
import { useAuthStore } from '@/stores/authStore'
import CreateEmployee from '@/components/forms/employee/createEmployee.vue'
import { usePermissions } from '@/composables/permissions'
const auth = useAuthStore()
const store = useNotificationStore()
const contacts = ref<Data<Contact>>()
const loading = ref(true)
const error = ref<string | null>(null)
const dataLoaded = ref(false)
const serverDown = ref(false)
const loaded = ref(false)
const page = ref(1)
const itemLimit = ref<Number | undefined>(25)
const totalPages = ref(1)
const searchQuery = ref('')
const refreshKey = ref(0)
const { permissions } = usePermissions()

const props = defineProps<{
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

function createEmployee() {
  props.openModal(
    CreateEmployee,
    {
      onCreated: () => {
        refreshContacts()
      },
    },
    'modal-large',
  )
}
function refreshContacts() {
  refreshKey.value++
}

function handlePaginationCorrection() {
  if (contacts.value?.items.length === 1 && page.value > 1) {
    page.value--
  } else {
    refreshContacts()
  }
}

const route = useRoute()
const filters = ref<Filter>({
  companyId: '',
  officeId: '',
  divisionId: '',
  departmentId: '',
  groupId: '',
})
const showTable = ref(false)

const noItems = computed(() => {
  if (serverDown.value) return 0
  return contacts.value?.totalItems || 0
})

let retryIntervalId: ReturnType<typeof setInterval> | null = null
let combinedFilter = ''

function handleSearch(query: string) {
  searchQuery.value = query
  page.value = 1
}

function onFilterUpdate(newFilters: Filter) {
  filters.value = { ...newFilters }
  page.value = 1
}

function onPageChange(newPage: number) {
  page.value = newPage
}

function toggleView() {
  showTable.value = !showTable.value
}
function onItemLimitChange(limit: number) {
  itemLimit.value = limit
  page.value = 1
}

async function loadContacts() {
  if (route.name !== 'homePage') return
  try {
    const filterConditions = []
    if (filters.value.companyId) filterConditions.push(`company_id="${filters.value.companyId}"`)
    if (filters.value.officeId) filterConditions.push(`office_id="${filters.value.officeId}"`)
    if (filters.value.divisionId) filterConditions.push(`division_id="${filters.value.divisionId}"`)
    if (filters.value.departmentId)
      filterConditions.push(`department_id="${filters.value.departmentId}"`)
    if (filters.value.groupId) filterConditions.push(`group_id="${filters.value.groupId}"`)
    const contactsFilter =
      filterConditions.length > 0 ? `(${filterConditions.join(' && ')})` : undefined

    let searchFilter: string | undefined = undefined
    if (searchQuery.value !== '') {
      searchFilter = `(name ?~ "${searchQuery.value}" || surname ?~ "${searchQuery.value}" || email ?~ "${searchQuery.value}" || position ?~ "${searchQuery.value}" || phone_number ?~ "${searchQuery.value}" || created ?~ "${searchQuery.value}" || updated ?~ "${searchQuery.value}")`
    }

    if (contactsFilter && searchFilter) {
      combinedFilter = `(${contactsFilter}) && ${searchFilter}`
    } else if (contactsFilter) {
      combinedFilter = contactsFilter
    } else if (searchFilter) {
      combinedFilter = searchFilter
    } else {
      combinedFilter = ''
    }

    const contactsResponse = await fetchData<Data<Contact>>('/employees/records', undefined, {
      page: page.value,
      perPage: itemLimit.value,
      expand: 'office_id',
      filter: combinedFilter,
    })

    contacts.value = contactsResponse
    totalPages.value = contactsResponse.totalPages
    error.value = null
    dataLoaded.value = true
    serverDown.value = false

    if (!loaded.value) {
      store.showSuccess('Kontaktai sėkmingai užkrauti')
      loaded.value = true
    }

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
        loadContacts()
      }, 5000)
    }
  } finally {
    loading.value = false
  }
}

watch(
  [page, itemLimit, () => filters.value, searchQuery, refreshKey],
  () => {
    loadContacts()
  },
  { immediate: true },
)

onUnmounted(() => {
  if (retryIntervalId) {
    clearInterval(retryIntervalId)
  }
})
</script>

<style scoped>
.button-bg-color {
  background-color: #0054a6;
  width: 75px;
  height: 60px;
}
.width-y {
  width: 85%;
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
.dropdown-menu,
.dropdown-content {
  background-color: transparent !important;
  box-shadow: none !important;
  margin-top: 0 !important;
  padding-top: 0 !important;
}
</style>

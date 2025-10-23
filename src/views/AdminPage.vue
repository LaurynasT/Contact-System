<script setup lang="ts">
import { fetchData } from '@/services/api'
import { useNotificationStore } from '@/stores/notificationStore'
import type { User } from '@/Interfaces/Users'
import { onUnmounted, ref, watch } from 'vue'
import AccountList from '@/components/forms/account/accountList.vue'
import Pagination from '@/components/pagination/pagination.vue'
import plusIcon from '@/assets/icons/Plus.png'
import type { Data } from '@/Interfaces/Data'
import createAccount from '@/components/forms/account/createAccount.vue'

const store = useNotificationStore()
const users = ref<Data<User>>()
const loading = ref(true)
const error = ref<string | null>(null)
const serverDown = ref(false)
const loaded = ref(false)
const page = ref(1)
const totalPages = ref(1)
const itemLimit = 25
const refreshKey = ref(0)

const props = defineProps<{
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()
function refreshUsers() {
  refreshKey.value++
}

function createUser() {
  props.openModal(
    createAccount,
    {
      onCreated: () => {
        refreshUsers()
      },
      openModal: props.openModal,
    },
    'modal-large',
  )
}
function handlePaginationCorrection() {
  if (users.value?.items.length === 1 && page.value > 1) {
    page.value--
  } else {
    refreshUsers()
  }
}

function onPageChange(newPage: number) {
  page.value = newPage
}

let retryIntervalId: ReturnType<typeof setInterval> | null = null

async function loadUsers() {
  try {
    const response = await fetchData<Data<User>>('/users/records', undefined, {
      page: page.value,
      perPage: itemLimit,
      expand: 'permissions_id',
    })
    users.value = response

    if (!loaded.value) {
      store.showSuccess('Paskyros sėkmingai užkrauti')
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
        loadUsers()
      }, 5000)
    }
  } finally {
    loading.value = false
  }
}
watch(
  [page, refreshKey],
  () => {
    loadUsers()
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
    <h1 class="is-size-2">Admin paskyros</h1>
    <div class="is-flex">
      <button class="create-button" @click="createUser">
        <img :src="plusIcon" />
      </button>
      <p class="mt-2 ml-5 is-size-4">Pridėti naują paskyrą</p>
    </div>
  </div>

  <div v-if="loading" class="has-text-black">Loading</div>
  <div v-else>
    <div v-if="serverDown || users?.items.length === 0">
      <div class="section has-text-centered">
        <p class="title is-5 mb-2 has-text-black">Nėra paskyrų</p>
      </div>
    </div>
    <div v-else>
      <AccountList
        :users="users?.items"
        :openModal="props.openModal"
        @refresh="refreshUsers"
        @check-pagination="handlePaginationCorrection"
      />
    </div>
    <Pagination
      v-if="!serverDown"
      @update:page="onPageChange"
      :page="page"
      :total-pages="totalPages"
    />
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

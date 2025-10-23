<script setup lang="ts">
import type { Data } from '@/Interfaces/Data'
import GroupItem from './groupItem.vue'
import type { Structure } from '@/Interfaces/Structures'
import { fetchData } from '@/services/api'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import { useRoute } from 'vue-router'
import Pagination from '@/components/pagination/pagination.vue'

const groups = ref<Structure[]>([])
const store = useNotificationStore()
const loading = ref(true)
const error = ref<string | null>(null)
const serverDown = ref(false)
const loaded = ref(false)
const retryIntervalId = ref<ReturnType<typeof setInterval> | null>(null)
const route = useRoute()
const page = ref(1)
const totalPages = ref(1)
const itemLimit = 25
const currentLoadId = ref(0)

const props = defineProps<{
  refreshKey: number
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

function onPageChange(newPage: number) {
  page.value = newPage
}

function handlePaginationCorrection() {
  if (groups.value.length === 1 && page.value > 1) {
    page.value--
  }
  refreshDivisions()
}
function refreshDivisions() {
  loaded.value = false
  loadGroups()
}

async function loadGroups() {
  if (route.name !== 'groupList') return
  const loadId = ++currentLoadId.value
  try {
    const response = await fetchData<Data<Structure>>('/groups/records', undefined, {
      page: page.value,
      perPage: itemLimit,
    })
    if (loadId !== currentLoadId.value) {
      return
    }
    groups.value = response.items
    totalPages.value = response.totalPages
    if (!loaded.value) {
      store.showSuccess('Grupės sėkmingai užkrauti')
      loaded.value = true
    }
    error.value = null
    serverDown.value = false

    if (retryIntervalId.value) {
      clearInterval(retryIntervalId.value)
      retryIntervalId.value = null
    }
  } catch (err: any) {
    error.value = err.message
    if (loadId !== currentLoadId.value) {
      return
    }
    serverDown.value = true
    if (!retryIntervalId.value) {
      store.showError('Serveris atsijunge. Bandoma išnaujo')
      retryIntervalId.value = setInterval(() => {
        loadGroups()
      }, 5000)
    }
  } finally {
    if (loadId === currentLoadId.value) {
      loading.value = false
    }
  }
}

watch(
  [() => route.name, () => props.refreshKey],
  ([newRouteName], [oldRouteName]) => {
    if (newRouteName !== oldRouteName && oldRouteName) {
      loaded.value = false
    }
    loadGroups()
  },
  { immediate: true },
)

watch(page, () => {
  loadGroups()
})

onUnmounted(() => {
  if (retryIntervalId.value) {
    clearInterval(retryIntervalId.value)
  }
  currentLoadId.value++
})
</script>

<template>
  <div v-if="loading">Loading</div>
  <div v-else-if="groups.length === 0" class="section has-text-centered">
    <p class="title is-5 mb-2 has-text-black">Nėra grupiu</p>
  </div>
  <div v-else class="box box-width mx-auto mt-4 p-0 has-background-white has-text-black">
    <div
      class="is-flex is-align-items-center is-justify-content-space-between has-background-light header-area"
    >
      <h1 class="ml-4 is-size-5">Pavadinimas</h1>
      <h1 class="mr-4 is-size-5">Veiksmas</h1>
    </div>
    <div class="p-4">
      <GroupItem
        v-for="group in groups"
        :key="group.id"
        :group="group"
        :openModal="props.openModal"
        @refresh="refreshDivisions"
        @check-pagination="handlePaginationCorrection"
      />
    </div>
  </div>
  <div>
    <Pagination
      v-if="!serverDown"
      :page="page"
      :total-pages="totalPages"
      @update:page="onPageChange"
    />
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

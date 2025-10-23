<template>
  <div class="is-flex div-width mx-auto is-justify-content-space-between has-text-black">
    <div class="field-group">
      <p class="">Įmonės</p>
      <select v-model="selectedCompany" class="select" @change="onCompanyChange">
        <option value="">Filtruoti įmones...</option>
        <option
          v-if="!serverDown"
          v-for="company in companies"
          :key="company.id"
          :value="company.id"
        >
          {{ company.name }}
        </option>
      </select>
    </div>

    <div class="field-group">
      <p>Adresai</p>
      <select class="select" v-model="selectedOffice" @change="onOfficeChange">
        <option value="">Filtruoti adresus...</option>
        <option
          v-if="!serverDown"
          v-for="office in filteredOffices"
          :key="office.expand?.office_id?.id"
          :value="office.expand?.office_id?.id"
        >
          {{ office.expand?.office_id?.street }} {{ office.expand?.office_id?.street_number }},
          {{ office.expand?.office_id?.city }}, {{ office.expand?.office_id?.country }}
        </option>
      </select>
    </div>

    <div class="field-group">
      <p>Padaliniai</p>
      <select class="select" v-model="selectedDivision" @change="onDivisionChange">
        <option value="">Filtruoti padalinius...</option>
        <option
          v-if="!serverDown"
          v-for="division in filteredDivisions"
          :key="division.expand?.division_id?.id"
          :value="division.expand?.division_id?.id"
        >
          {{ division.expand?.division_id?.name }}
        </option>
      </select>
    </div>

    <div class="field-group">
      <p>Skyriai</p>
      <select class="select" v-model="selectedDepartment" @change="onDepartmentChange">
        <option value="">Filtruoti skyrius...</option>
        <option
          v-if="!serverDown"
          v-for="department in filteredDepartments"
          :key="department.expand?.department_id?.id"
          :value="department.expand?.department_id?.id"
        >
          {{ department.expand?.department_id?.name }}
        </option>
      </select>
    </div>

    <div class="field-group">
      <p>Grupės</p>
      <select class="select" v-model="selectedGroup">
        <option value="">Filtruoti grupes...</option>
        <option
          v-if="!serverDown"
          v-for="group in filteredGroups"
          :key="group.expand?.group_id?.id"
          :value="group.expand?.group_id?.id"
        >
          {{ group.expand?.group_id?.name }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CompaniesOffices } from '@/Interfaces/CompaniesOffices'
import type { DepartmentsGroups } from '@/Interfaces/DepartmentsGroups'
import type { DivisionsDepartments } from '@/Interfaces/DivisionsDepartments'
import type { Filter } from '@/Interfaces/Filter'
import type { OfficesDivisions } from '@/Interfaces/OfficesDivisions'
import type { Structure } from '@/Interfaces/Structures'
import type { Data } from '@/Interfaces/Data'
import { fetchData } from '@/services/api'
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const emit = defineEmits<{
  (e: 'update:filters', filters: Filter): void
}>()
const props = defineProps<{
  serverDown: boolean
}>()

const selectedCompany = ref('')
const selectedOffice = ref('')
const selectedDivision = ref('')
const selectedDepartment = ref('')
const selectedGroup = ref('')
const serverDown = ref(false)
const companies = ref<Structure[]>([])
const companiesOffices = ref<CompaniesOffices[]>([])
const officesDivisions = ref<OfficesDivisions[]>([])
const divisionsDepartments = ref<DivisionsDepartments[]>([])
const departmentsGroups = ref<DepartmentsGroups[]>([])
const loaded = ref(false)

let retryIntervalId: ReturnType<typeof setInterval> | null = null

const filteredOffices = computed(() =>
  companiesOffices.value.filter((o) => o.company_id === selectedCompany.value),
)

const filteredDivisions = computed(() =>
  officesDivisions.value.filter((d) => d.office_id === selectedOffice.value),
)

const filteredDepartments = computed(() =>
  divisionsDepartments.value.filter((d) => d.division_id === selectedDivision.value),
)

const filteredGroups = computed(() => {
  return departmentsGroups.value.filter((g) => g.department_id === selectedDepartment.value)
})

async function fetchCompanies() {
  try {
    const res = await fetchData<Data<Structure>>('/companies/records')
    companies.value = res.items

    if (!loaded.value) {
      loaded.value = true
    }
    serverDown.value = false
    if (retryIntervalId) {
      clearInterval(retryIntervalId)
      retryIntervalId = null
    }
  } catch (err: any) {
    serverDown.value = true
    if (!retryIntervalId) {
      retryIntervalId = setInterval(() => {
        fetchCompanies()
      }, 5000)
    }
  }
}

onMounted(() => {
  fetchCompanies()
})

function emitFilters() {
  emit('update:filters', {
    companyId: selectedCompany.value,
    officeId: selectedOffice.value,
    divisionId: selectedDivision.value,
    departmentId: selectedDepartment.value,
    groupId: selectedGroup.value,
  })
}

function resetFilters() {
  selectedCompany.value = ''
  selectedOffice.value = ''
  selectedDivision.value = ''
  selectedDepartment.value = ''
  selectedGroup.value = ''

  companiesOffices.value = []
  officesDivisions.value = []
  divisionsDepartments.value = []
  departmentsGroups.value = []

  fetchCompanies()
  emitFilters()
}

async function onCompanyChange() {
  try {
    selectedOffice.value = ''
    selectedDivision.value = ''
    selectedDepartment.value = ''
    selectedGroup.value = ''
    companiesOffices.value = []
    serverDown.value = false

    if (!selectedCompany.value) {
      emitFilters()
      return
    }

    const res = await fetchData<Data<CompaniesOffices>>('/companies_offices/records', undefined, {
      filter: `company_id="${selectedCompany.value}"`,
      expand: 'office_id',
    })
    companiesOffices.value = res.items
    emitFilters()
  } catch (err: any) {
    serverDown.value = true
    resetFilters()
  }
}

async function onOfficeChange() {
  try {
    selectedDivision.value = ''
    selectedDepartment.value = ''
    selectedGroup.value = ''
    officesDivisions.value = []
    serverDown.value = false

    if (!selectedOffice.value) {
      emitFilters()
      return
    }

    const res = await fetchData<Data<OfficesDivisions>>('/offices_divisions/records', undefined, {
      filter: `office_id="${selectedOffice.value}"`,
      expand: 'division_id',
    })
    officesDivisions.value = res.items
    emitFilters()
  } catch (err: any) {
    serverDown.value = true
    resetFilters()
  }
}

async function onDivisionChange() {
  try {
    selectedDepartment.value = ''
    selectedGroup.value = ''
    divisionsDepartments.value = []
    serverDown.value = false

    if (!selectedDivision.value) {
      emitFilters()
      return
    }

    const res = await fetchData<Data<DivisionsDepartments>>(
      '/divisions_departments/records',
      undefined,
      {
        filter: `division_id="${selectedDivision.value}"`,
        expand: 'department_id',
      },
    )
    divisionsDepartments.value = res.items
    emitFilters()
  } catch (err: any) {
    serverDown.value = true
    resetFilters()
  }
}

async function onDepartmentChange() {
  try {
    selectedGroup.value = ''
    departmentsGroups.value = []
    serverDown.value = false

    if (!selectedDepartment.value) {
      emitFilters()
      return
    }

    const res = await fetchData<Data<DepartmentsGroups>>('/departments_groups/records', undefined, {
      filter: `department_id="${selectedDepartment.value}"`,
      expand: 'group_id',
    })
    departmentsGroups.value = res.items
    emitFilters()
  } catch (err: any) {
    serverDown.value = true
    resetFilters()
  }
}

watch(selectedGroup, () => {
  emitFilters()
})

watch(
  () => props.serverDown,
  (isDown) => {
    if (isDown) {
      resetFilters()
    }
  },
)

onUnmounted(() => {
  if (retryIntervalId) {
    clearInterval(retryIntervalId)
  }
})
</script>

<style scoped>
.select {
  width: 250px;
}
.field-group {
  display: flex;
  flex-direction: column;
}
.select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.div-width {
  width: 100%;
}
</style>

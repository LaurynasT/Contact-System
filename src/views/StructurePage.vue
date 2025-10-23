<script setup lang="ts">
import plusIcon from '@/assets/icons/Plus.png'
import createOffice from '@/components/forms/structure/office/createOffice.vue'
import createDivision from '@/components/forms/structure/division/createDivision.vue'
import createDepartment from '@/components/forms/structure/department/createDepartment.vue'
import createGroup from '@/components/forms/structure/group/createGroup.vue'
import { useRoute } from 'vue-router'
import { ref } from 'vue'
import { usePermissions } from '@/composables/permissions'

const route = useRoute()
const refreshKey = ref(0)
const { permissions } = usePermissions()

const props = defineProps<{
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

function refreshStrucutre() {
  refreshKey.value++
}
const handleCreate = () => {
  switch (route.name) {
    case 'officeList':
      props.openModal(
        createOffice,
        {
          onCreated: () => {
            refreshStrucutre()
          },
        },
        'modal-large',
      )
      break
    case 'divisionList':
      props.openModal(
        createDivision,
        {
          onCreated: () => {
            refreshStrucutre()
          },
        },
        'modal-medium',
      )
      break
    case 'departmentList':
      props.openModal(
        createDepartment,
        {
          onCreated: () => {
            refreshStrucutre()
          },
        },
        'modal-medium',
      )
      break
    case 'groupList':
      props.openModal(
        createGroup,
        {
          onCreated: () => {
            refreshStrucutre()
          },
        },
        'modal-medium',
      )
      break
  }
}
</script>
<template>
  <div class="width-y mx-auto">
    <div class="has-text-black">
      <h1 class="is-size-2">Struktūra</h1>
      <div
        v-if="
          (route.name === 'officeList' && permissions?.edit_offices) ||
          (route.name !== 'officeList' && permissions?.edit_structure)
        "
        class="is-flex"
      >
        <button class="create-button" @click="handleCreate">
          <img :src="plusIcon" />
        </button>
        <p class="mt-2 ml-5 is-size-4">Pridėti naują struktūrą:</p>
      </div>
    </div>
  </div>
  <div class="is-flex is-flex-justify-content-start mx-auto width-y mt-6">
    <RouterLink
      :to="{ name: 'officeList' }"
      class="button button-color ml-2"
      exact-active-class="active-button"
    >
      Ofisai
    </RouterLink>
    <RouterLink
      :to="{ name: 'divisionList' }"
      class="button button-color ml-2"
      exact-active-class="active-button"
    >
      Padaliniai
    </RouterLink>
    <RouterLink
      :to="{ name: 'departmentList' }"
      class="button button-color ml-2"
      exact-active-class="active-button"
    >
      Skyriai
    </RouterLink>
    <RouterLink
      :to="{ name: 'groupList' }"
      class="button button-color ml-2"
      exact-active-class="active-button"
    >
      Grupės
    </RouterLink>
  </div>
  <RouterView :key="refreshKey" :openModal="props.openModal" :refreshKey="refreshKey" />
</template>

<style scoped>
.button-color {
  background-color: #0054a6;
  border-color: #0054a6;
  color: white;
  width: 150px;
  border-width: 2px;
}
.button-color:active {
  background-color: white;
  color: black;
}
.active-button {
  background-color: white;
  color: black;
}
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

<template>
  <div class="is-flex is-align-items-center mb-5">
    <figure class="image is-96x96 mr-4 mt-3">
      <img :src="imgSrc" alt="Contact photo" class="image is-96x96" style="object-fit: cover" />
    </figure>
    <div>
      <h1 class="title is-size-3 mb-1 has-text-black is-ellipsis">
        {{ employee?.name }} {{ employee?.surname }}
      </h1>
      <p class="subtitle is-size-5 has-text-black is-ellipsis">
        Pozicija: {{ employee?.position }}
      </p>
    </div>
  </div>
  <div class="box mt-5 has-background-white has-text-black">
    <div class="columns is-multiline">
      <div class="column is-half">
        <h1 class="is-size-4">Kontaktinės detalės:</h1>
      </div>
      <div class="column is-half">
        <h1 class="is-size-4">Kompanijos detalės:</h1>
      </div>
      <div class="column is-12">
        <div class="hr-new"></div>
      </div>
      <div class="column is-half">
        <p class="is-ellipsis">
          Elektroninis paštas:
          <template v-if="props.employee?.email">
            <a :href="`mailto:${props.employee.email}`">{{ noEmail }}</a>
          </template>
          <template v-else>
            {{ noEmail }}
          </template>
        </p>
        <br />
        <p class="is-ellipsis">
          Telefono numeris:
          <template v-if="props.employee?.phone_number">
            <a :href="`tel:${props.employee.phone_number}`">{{ noPhoneNumber }}</a>
          </template>
          <template v-else>
            {{ noPhoneNumber }}
          </template>
        </p>
        <br />
      </div>
      <div class="column is-half">
        <p class="is-ellipsis">Kompanija: {{ noCompany }}</p>
        <br />
        <p class="is-ellipsis">Būstinė: {{ noOffice }}</p>
        <br />
        <p class="is-ellipsis">Padalinys: {{ noDivision }}</p>
        <br />
        <p class="is-ellipsis">Skyrius: {{ noDepartment }}</p>
        <br />
        <p class="is-ellipsis">Grupė: {{ noGroup }}</p>
        <br />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { Contact } from '@/Interfaces/Contacts'
import altSrc from '@/assets/icons/TestAccount.png'
import { computed, ref } from 'vue'
import { IMAGE_URL } from '@/services/api'

const props = defineProps<{
  employee: Contact | null
}>()

const noCompany = computed(() => props.employee?.expand?.company_id?.name || 'Nėra kompanijos')

const noOffice = computed(() => props.employee?.expand?.office_id?.name || 'Nėra ofiso')

const noDivision = computed(() => props.employee?.expand?.division_id?.name || 'Nėra padalinio')

const noDepartment = computed(() => props.employee?.expand?.department_id?.name || 'Nėra skyriaus')

const noGroup = computed(() => props.employee?.expand?.group_id?.name || 'Nėra grupės')

const noPhoneNumber = computed(() => props.employee?.phone_number || 'Nėra telefono numerio')

const noEmail = computed(() => props.employee?.email || 'Nėra elektroninio pašto')

const imgSrc = computed(() =>
  props.employee?.id && props.employee?.photo
    ? `${IMAGE_URL}employees/${props.employee.id}/${props.employee.photo}`
    : altSrc,
)
</script>
<style scoped>
.hr-new {
  width: 100%;
  border-bottom: 0.5px solid black;
  margin-bottom: 1rem;
}
.is-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 600px;
}
.box {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
  max-width: 85%;
  min-width: 350px;
}
</style>

<script setup lang="ts">
import type { Contact } from '@/Interfaces/Contacts'
import EmployeeItemCard from './employeeItemCard.vue'
import { ref } from 'vue'

const props = defineProps<{
  contacts: Contact[] | undefined
  openModal: (component: any, props?: Record<string, any>, modalSize?: string) => void
}>()

const emit = defineEmits(['refresh', 'check-pagination', 'update:contacts'])

const draggedItem = ref<Contact | null>(null)
const dragOverItem = ref<string | null>(null)

function handleDragStart(event: DragEvent, contact: Contact) {
  draggedItem.value = contact
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/html', contact.id)
  }
}

function handleDragOver(event: DragEvent, contact: Contact) {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
  dragOverItem.value = contact.id
}

function handleDragLeave() {
  dragOverItem.value = null
}

function handleDrop(event: DragEvent, contact: Contact) {
  event.preventDefault()
  dragOverItem.value = null

  if (!draggedItem.value || draggedItem.value.id === contact.id) {
    draggedItem.value = null
    return
  }

  const draggedIndex = props.contacts?.findIndex((c) => c.id === draggedItem.value!.id)
  const targetIndex = props.contacts?.findIndex((c) => c.id === contact.id)

  if (draggedIndex === -1 || targetIndex === -1) {
    draggedItem.value = null
    return
  }

  const updatedContacts = [...props.contacts!]
  const [removed] = updatedContacts.splice(draggedIndex!, 1)
  updatedContacts.splice(targetIndex!, 0, removed)

  emit('update:contacts', updatedContacts)
  draggedItem.value = null
}

function handleDragEnd() {
  draggedItem.value = null
  dragOverItem.value = null
}
</script>

<template>
  <div class="columns is-multiline mt-5 width-y mx-auto">
    <div
      v-for="contact in contacts"
      :key="contact.id"
      class="column is-one-quarter is-flex is-align-items-stretch"
      :class="{
        'is-dragging': draggedItem?.id === contact.id,
        'drag-over': dragOverItem === contact.id,
      }"
      draggable="true"
      @dragstart="handleDragStart($event, contact)"
      @dragover="handleDragOver($event, contact)"
      @dragleave="handleDragLeave"
      @drop="handleDrop($event, contact)"
      @dragend="handleDragEnd"
    >
      <EmployeeItemCard
        :contact="contact"
        class="card"
        :openModal="props.openModal"
        @refresh="$emit('refresh')"
        @check-pagination="$emit('check-pagination')"
      />
    </div>
  </div>
</template>

<style scoped>
.card {
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-left: 10px;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.width-y {
  width: 85%;
}

.is-dragging {
  opacity: 0.5;
  transform: rotate(5deg);
}

.drag-over {
  transform: scale(1.02);
  box-shadow: 0 4px 8px rgba(0, 84, 166, 0.3);
}

.column {
  cursor: move;
}

.column:hover {
  transform: translateY(-2px);
}
</style>

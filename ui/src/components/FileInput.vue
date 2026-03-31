<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    selectedFile: File | null
    accept?: string
  }>(),
  {
    accept: '',
  }
)

const emit = defineEmits<{
  'file-selected': [file: File]
}>()

const isDragging = ref(false)
const fileInput = ref<HTMLInputElement>()

const handleFileSelect = (file: File) => {
  if (file) {
    emit('file-selected', file)
  }
}

const handleInputChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files[0]) {
    handleFileSelect(files[0])
  }
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = () => {
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
  const files = event.dataTransfer?.files
  if (files && files[0]) {
    handleFileSelect(files[0])
  }
}

const openFileDialog = () => {
  fileInput.value?.click()
}
</script>

<template>
  <div
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
    :class="[
      'p-6 border-2 border-dashed rounded-lg transition-colors cursor-pointer',
      isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400',
    ]"
    @click="openFileDialog"
  >
    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      class="hidden"
      @change="handleInputChange"
    />

    <div class="text-center">
      <div v-if="!selectedFile" class="space-y-2">
        <p class="text-2xl">📁</p>
        <p class="font-medium text-gray-900">Drag and drop your file here</p>
        <p class="text-sm text-gray-500">or click to browse</p>
      </div>

      <div v-else class="space-y-3">
        <p class="text-2xl">✓</p>
        <p class="font-medium text-gray-900">{{ selectedFile.name }}</p>
        <p class="text-sm text-gray-600">{{ (selectedFile.size / 1024).toFixed(2) }} KB</p>
        <p class="text-xs text-gray-500">Click to replace or drag a new file</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTranslations } from '@/composables/useTranslations'
import Button from '@/components/Button.vue'
import Select from '@/components/Select.vue'
import FileInput from '@/components/FileInput.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const router = useRouter()
const { mappings, loading, error, modules, fetchMappings, uploadFile, jobStatus } =
  useTranslations()

const selectedModule = ref('')
const selectedLang = ref('')
const selectedFile = ref<File | null>(null)
const uploadError = ref<string | null>(null)
const uploadSuccess = ref(false)
const availableLangs = ref<string[]>([])
const newLanguagesCreated = ref<Set<string>>(new Set())

const availableLanguages = computed(() => {
  if (!selectedModule.value) return []
  const langs = mappings.value
    .filter((m) => m.module === selectedModule.value)
    .map((m) => m.lang)
    .sort()
  return [...new Set([...langs, ...availableLangs.value])].sort()
})

const canUpload = computed(() => selectedModule.value && selectedLang.value && selectedFile.value)

// Clear language and file when module changes
watch(selectedModule, () => {
  selectedLang.value = ''
  selectedFile.value = null
})

// Clear file when language changes
watch(selectedLang, () => {
  selectedFile.value = null
})

onMounted(() => {
  if (!mappings.value.length) {
    fetchMappings()
  }
})

const handleFileSelected = (file: File) => {
  selectedFile.value = file
  uploadError.value = null
}

const handleCreateLanguage = (newLang: string) => {
  // Add the new language to the available options and mark it as new
  if (!availableLangs.value.includes(newLang)) {
    availableLangs.value.push(newLang)
    availableLangs.value.sort()
  }
  newLanguagesCreated.value.add(newLang)
}

const handleUpload = async () => {
  if (!canUpload.value) return

  uploadError.value = null
  uploadSuccess.value = false

  try {
    const isNewLanguage = newLanguagesCreated.value.has(selectedLang.value)
    const response = await uploadFile(selectedFile.value!, selectedModule.value, selectedLang.value, isNewLanguage)

    uploadSuccess.value = true
    selectedFile.value = null

    // If async job, navigate to job status page
    if (response.status === 'processing' && response.jobId) {
      setTimeout(() => {
        router.push({ name: 'JobStatus', params: { jobId: response.jobId } })
      }, 1500)
    }
  } catch (err) {
    uploadError.value = err instanceof Error ? err.message : 'Failed to upload file'
  }
}
</script>

<template>
  <div class="max-w-2xl">
    <div class="bg-white rounded-lg shadow p-6">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Import Translations</h2>
      <p class="text-gray-600 mb-6">Upload a .xlsx or .csv file with your translations</p>

      <LoadingSpinner v-if="loading && !mappings.length" />

      <div v-else class="space-y-4">
        <!-- Error Message -->
        <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {{ error }}
        </div>

        <!-- Success Message -->
        <div
          v-if="uploadSuccess"
          class="p-4 bg-green-50 border border-green-200 rounded text-green-700"
        >
          ✓ File uploaded successfully!
          <span v-if="jobStatus?.status === 'done'"> All translations have been processed.</span>
          <span v-else> Check the Job Status page for progress.</span>
        </div>

        <!-- Upload Error -->
        <div v-if="uploadError" class="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {{ uploadError }}
        </div>

        <!-- Module Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2"> Module </label>
          <Select
            v-model="selectedModule"
            :options="modules"
            placeholder="Select a module..."
          />
        </div>

        <!-- Language Selection -->
        <div v-if="selectedModule">
          <label class="block text-sm font-medium text-gray-700 mb-2"> Language </label>
          <Select
            v-model="selectedLang"
            :options="availableLanguages"
            placeholder="Select a language..."
            searchable
            creatable
            @create="handleCreateLanguage"
          />
        </div>

        <!-- File Input -->
        <div v-if="selectedModule && selectedLang">
          <label class="block text-sm font-medium text-gray-700 mb-2"> Translation File </label>
          <FileInput
            accept=".xlsx,.csv"
            :selected-file="selectedFile"
            @file-selected="handleFileSelected"
          />
          <p class="mt-1 text-xs text-gray-500">Supported formats: .xlsx, .csv</p>
        </div>

        <!-- Summary -->
        <div v-if="selectedModule && selectedLang && selectedFile" class="p-4 bg-blue-50 rounded border border-blue-200">
          <p class="text-sm text-blue-900">
            <strong>Module:</strong> {{ selectedModule }} | <strong>Language:</strong>
            {{ selectedLang }}
          </p>
          <p class="text-sm text-blue-900 mt-1">
            <strong>File:</strong> {{ selectedFile.name }} ({{ (selectedFile.size / 1024).toFixed(2) }} KB)
          </p>
        </div>

        <!-- Upload Button -->
        <div class="flex gap-3">
          <Button
            :disabled="!canUpload || loading"
            :loading="loading"
            @click="handleUpload"
          >
            📤 Upload File
          </Button>
          <Button
            v-if="selectedFile"
            variant="secondary"
            @click="selectedFile = null"
          >
            Clear
          </Button>
        </div>

        <!-- File Requirements -->
        <div class="p-4 bg-yellow-50 rounded border border-yellow-200 text-sm text-yellow-800">
          <strong>File Requirements:</strong>
          <ul class="list-disc list-inside mt-2 space-y-1">
            <li>Must have "key" and "value" columns</li>
            <li>No duplicate keys allowed</li>
            <li>Maximum file size: 10 MB</li>
            <li>Maximum 50,000 rows</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Job Status Section -->
    <div v-if="jobStatus && jobStatus.status !== 'done'" class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h3 class="font-semibold text-blue-900 mb-3">Processing Status</h3>
      <div class="space-y-2 text-sm text-blue-800">
        <div v-for="(step, key) in jobStatus.steps" :key="key" class="flex items-center gap-2">
          <span v-if="step === 'done'" class="text-green-600">✓</span>
          <span v-else-if="step === 'in_progress'" class="text-blue-600">⟳</span>
          <span v-else class="text-gray-400">○</span>
          <span class="capitalize">{{ key }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>

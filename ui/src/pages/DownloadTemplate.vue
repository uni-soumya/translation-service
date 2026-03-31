<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTranslations } from '@/composables/useTranslations'
import Button from '@/components/Button.vue'
import Select from '@/components/Select.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const { mappings, loading, error, modules, fetchMappings, downloadTemplate } =
  useTranslations()

const selectedModule = ref('')
const selectedLang = ref('')

const availableLanguages = computed(() => {
  if (!selectedModule.value) return []
  return mappings.value
    .filter((m) => m.module === selectedModule.value)
    .map((m) => m.lang)
    .sort()
})

onMounted(() => {
  if (!mappings.value.length) {
    fetchMappings()
  }
})

const canDownload = computed(() => selectedModule.value && selectedLang.value)

const handleDownload = async () => {
  if (canDownload.value) {
    await downloadTemplate(selectedModule.value, selectedLang.value)
  }
}
</script>

<template>
  <div class="max-w-2xl">
    <div class="bg-white rounded-lg shadow p-6">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Download Template</h2>
      <p class="text-gray-600 mb-6">Select a module and language to download the locale template</p>

      <LoadingSpinner v-if="loading && !mappings.length" />

      <div v-else class="space-y-4">
        <!-- Error Message -->
        <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {{ error }}
        </div>

        <!-- Module Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2"> Module </label>
          <Select
            v-model="selectedModule"
            :options="modules"
            placeholder="Select a module..."
          />
          <p class="mt-1 text-xs text-gray-500">Available modules: {{ modules.length }}</p>
        </div>

        <!-- Language Selection -->
        <div v-if="selectedModule">
          <label class="block text-sm font-medium text-gray-700 mb-2"> Language </label>
          <Select
            v-model="selectedLang"
            :options="availableLanguages"
            placeholder="Select a language..."
          />
          <p class="mt-1 text-xs text-gray-500">
            Available languages: {{ availableLanguages.length }}
          </p>
        </div>

        <!-- Module Info -->
        <div v-if="selectedModule && selectedLang" class="p-4 bg-blue-50 rounded border border-blue-200">
          <p class="text-sm text-blue-900">
            <strong>Module:</strong> {{ selectedModule }} | <strong>Language:</strong>
            {{ selectedLang }}
          </p>
          <p class="text-xs text-blue-700 mt-2">
            This will download the .xlsx template with all translation keys for this module.
          </p>
        </div>

        <!-- Download Button -->
        <div class="flex gap-3">
          <Button
            :disabled="!canDownload || loading"
            :loading="loading"
            @click="handleDownload"
          >
            📥 Download Template
          </Button>
        </div>
      </div>
    </div>

    <!-- Help Section -->
    <div class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h3 class="font-semibold text-blue-900 mb-2">How to use:</h3>
      <ol class="text-sm text-blue-800 space-y-1 list-decimal list-inside">
        <li>Select a module (e.g., measurement, kaas, common)</li>
        <li>Select a language (e.g., en, fr, es)</li>
        <li>Click "Download Template"</li>
        <li>Edit the .xlsx file in Excel or Google Sheets</li>
        <li>Use "Import Translations" to upload your changes</li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
</style>

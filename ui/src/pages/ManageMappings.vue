<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTranslations } from '@/composables/useTranslations'
import Button from '@/components/Button.vue'
import Select from '@/components/Select.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import type { MappingRecord } from '@/types'

const { mappings, loading, error, modules, fetchMappings, downloadTemplate } =
  useTranslations()

const selectedModule = ref('')
const filterLang = ref('')

const filteredMappings = computed(() => {
  let result = mappings.value

  if (selectedModule.value) {
    result = result.filter((m) => m.module === selectedModule.value)
  }

  if (filterLang.value) {
    result = result.filter((m) => m.lang === filterLang.value)
  }

  return result.sort((a, b) => {
    if (a.module !== b.module) return a.module.localeCompare(b.module)
    return a.lang.localeCompare(b.lang)
  })
})

const uniqueLanguages = computed(() => {
  if (!selectedModule.value) {
    // Show all languages when no module is selected
    const langs = new Set(mappings.value.map((m) => m.lang))
    return Array.from(langs).sort()
  } else {
    // Show only languages for the selected module
    const langs = new Set(
      mappings.value
        .filter((m) => m.module === selectedModule.value)
        .map((m) => m.lang)
    )
    return Array.from(langs).sort()
  }
})

const statsModule = computed(() => {
  if (!selectedModule.value) return 0
  return mappings.value.filter((m) => m.module === selectedModule.value).length
})

onMounted(() => {
  if (!mappings.value.length) {
    fetchMappings()
  }
})

const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleString()
  } catch {
    return dateString
  }
}

const handleDownload = async (mapping: MappingRecord) => {
  await downloadTemplate(mapping.module, mapping.lang)
}
</script>

<template>
  <div>
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Manage Mappings</h2>
      <p class="text-gray-600 mb-6">View and manage published locale files</p>

      <LoadingSpinner v-if="loading && !mappings.length" />

      <div v-else class="space-y-4">
        <!-- Error Message -->
        <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {{ error }}
        </div>

        <!-- Filters -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"> Filter by Module </label>
            <Select
              v-model="selectedModule"
              :options="['', ...modules]"
              :display-options="['All Modules', ...modules]"
              placeholder="All modules..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"> Filter by Language </label>
            <Select
              v-model="filterLang"
              :options="['', ...uniqueLanguages]"
              :display-options="['All Languages', ...uniqueLanguages]"
              placeholder="All languages..."
            />
          </div>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-3 gap-4">
          <div class="p-3 bg-blue-50 rounded border border-blue-200">
            <p class="text-xs text-blue-600 font-medium">Total Mappings</p>
            <p class="text-2xl font-bold text-blue-900">{{ mappings.length }}</p>
          </div>
          <div class="p-3 bg-purple-50 rounded border border-purple-200">
            <p class="text-xs text-purple-600 font-medium">Modules</p>
            <p class="text-2xl font-bold text-purple-900">{{ modules.length }}</p>
          </div>
          <div class="p-3 bg-green-50 rounded border border-green-200">
            <p class="text-xs text-green-600 font-medium">Languages</p>
            <p class="text-2xl font-bold text-green-900">{{ uniqueLanguages.length }}</p>
          </div>
        </div>

        <!-- Table -->
        <div class="overflow-x-auto">
          <table class="min-w-full border-collapse">
            <thead>
              <tr class="bg-gray-50 border-b border-gray-200">
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900">Module</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900">Language</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900">Commit SHA</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900">Updated</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900">S3 Path</th>
                <th class="px-4 py-3 text-center text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(mapping, idx) in filteredMappings"
                :key="idx"
                class="border-b border-gray-200 hover:bg-gray-50"
              >
                <td class="px-4 py-3 text-sm text-gray-900 font-medium">{{ mapping.module }}</td>
                <td class="px-4 py-3 text-sm text-gray-700">{{ mapping.lang }}</td>
                <td class="px-4 py-3 text-sm text-gray-600 font-mono">
                  {{ mapping.commitSha.substring(0, 8) }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-600">{{ formatDate(mapping.updatedAt) }}</td>
                <td class="px-4 py-3 text-sm text-gray-600">
                  <code class="text-xs bg-gray-100 px-2 py-1 rounded">{{ mapping.s3Path }}</code>
                </td>
                <td class="px-4 py-3 text-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    @click="handleDownload(mapping)"
                  >
                    📥 Download
                  </Button>
                </td>
              </tr>
              <tr v-if="!filteredMappings.length">
                <td colspan="6" class="px-4 py-8 text-center text-gray-500">
                  No mappings found
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Info -->
        <div class="text-sm text-gray-600">
          Showing {{ filteredMappings.length }} of {{ mappings.length }} mappings
        </div>
      </div>
    </div>

    <!-- Info Section -->
    <div class="p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h3 class="font-semibold text-blue-900 mb-2">About Mappings:</h3>
      <p class="text-sm text-blue-800">
        Mappings show all module and language combinations that have been published. Each mapping
        includes a Git commit SHA (for version control), upload timestamp, and the S3/CDN path where
        the locale file is stored.
      </p>
    </div>
  </div>
</template>

<style scoped>
</style>

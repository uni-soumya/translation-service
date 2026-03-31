<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import translationService from '@/services/translationService'
import Button from '@/components/Button.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import type { JobStatus } from '@/types'

const route = useRoute()
const router = useRouter()

const jobId = route.params.jobId as string
const jobStatus = ref<JobStatus | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const isPolling = ref(false)

const statusColors = {
  done: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  processing: 'bg-blue-100 text-blue-800',
  pending: 'bg-yellow-100 text-yellow-800',
  validating: 'bg-blue-100 text-blue-800',
  committing: 'bg-blue-100 text-blue-800',
  publishing: 'bg-blue-100 text-blue-800',
}

const stepStatusColors = {
  done: 'bg-green-50 border-green-200',
  in_progress: 'bg-blue-50 border-blue-200',
  failed: 'bg-red-50 border-red-200',
  pending: 'bg-gray-50 border-gray-200',
}

const stepIcons = {
  done: '✓',
  in_progress: '⟳',
  failed: '✗',
  pending: '○',
}

const fetchJobStatus = async () => {
  try {
    const data = await translationService.getJobStatus(jobId)
    jobStatus.value = data
    error.value = null

    // Continue polling if not done
    if (data.status !== 'done' && data.status !== 'failed') {
      isPolling.value = true
      setTimeout(fetchJobStatus, 2000)
    } else {
      isPolling.value = false
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to fetch job status'
    isPolling.value = false
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchJobStatus()
})
</script>

<template>
  <div class="max-w-2xl">
    <div class="bg-white rounded-lg shadow p-6">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Job Status</h2>
      <p class="text-gray-600 mb-6">Track the progress of your translation upload</p>

      <LoadingSpinner v-if="loading && !jobStatus" />

      <div v-else class="space-y-6">
        <!-- Error Message -->
        <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {{ error }}
        </div>

        <!-- Job Header -->
        <div v-if="jobStatus" class="border-b border-gray-200 pb-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Job ID</p>
              <p class="font-mono text-sm text-gray-900 break-all">{{ jobStatus.jobId }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm text-gray-600">Status</p>
              <span
                :class="[
                  'inline-block px-3 py-1 rounded-full text-sm font-medium',
                  statusColors[jobStatus.status] || 'bg-gray-100 text-gray-800',
                ]"
              >
                {{ jobStatus.status.toUpperCase() }}
              </span>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p class="text-gray-600">Keys Count</p>
              <p class="text-lg font-bold text-gray-900">{{ jobStatus.keysCount }}</p>
            </div>
            <div v-if="isPolling" class="flex items-center gap-2 text-blue-600">
              <span class="animate-spin">⟳</span> Polling for updates...
            </div>
          </div>
        </div>

        <!-- Progress Steps -->
        <div v-if="jobStatus" class="space-y-3">
          <h3 class="font-semibold text-gray-900 text-lg">Processing Steps</h3>
          <div class="space-y-2">
            <div
              v-for="(status, stepName) in jobStatus.steps"
              :key="stepName"
              :class="['p-3 border rounded transition-colors', stepStatusColors[status]]"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="text-lg font-bold">{{ stepIcons[status] }}</span>
                  <span class="capitalize font-medium text-gray-900">{{ stepName }}</span>
                </div>
                <span class="text-xs uppercase text-gray-600">{{ status }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Warnings -->
        <div v-if="jobStatus && jobStatus.warnings.length > 0">
          <h3 class="font-semibold text-gray-900 text-lg mb-3">Warnings</h3>
          <div class="space-y-2">
            <div
              v-for="(warning, idx) in jobStatus.warnings"
              :key="idx"
              class="p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800"
            >
              ⚠️ {{ warning }}
            </div>
          </div>
        </div>

        <!-- Error Details -->
        <div v-if="jobStatus && jobStatus.error" class="p-4 bg-red-50 border border-red-200 rounded">
          <h3 class="font-semibold text-red-900 mb-2">Error</h3>
          <p class="text-sm text-red-800 whitespace-pre-wrap">{{ jobStatus.error }}</p>
        </div>

        <!-- Actions -->
        <div class="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            v-if="jobStatus && (jobStatus.status === 'done' || jobStatus.status === 'failed')"
            @click="router.push('/import')"
          >
            ← Back to Import
          </Button>
          <Button v-else variant="secondary" @click="fetchJobStatus"> 🔄 Refresh </Button>
        </div>
      </div>
    </div>

    <!-- Status Legend -->
    <div class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h3 class="font-semibold text-blue-900 mb-2">Status Guide:</h3>
      <ul class="text-sm text-blue-800 space-y-1">
        <li><strong>pending</strong> - Waiting to start processing</li>
        <li><strong>validating</strong> - Checking file format and content</li>
        <li><strong>committing</strong> - Creating GitHub commit with the changes</li>
        <li><strong>publishing</strong> - Uploading to S3 and invalidating CDN cache</li>
        <li><strong>done</strong> - All steps completed successfully</li>
        <li><strong>failed</strong> - An error occurred during processing</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
</style>

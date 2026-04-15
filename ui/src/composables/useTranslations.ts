import { ref, computed } from 'vue'
import translationService from '@/services/translationService'
import type { MappingRecord, JobStatus, ValidationError } from '@/types'

export function useTranslations() {
  const mappings = ref<MappingRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const jobStatus = ref<JobStatus | null>(null)
  const isPolling = ref(false)

  const modules = computed(() => {
    const unique = new Set(mappings.value.map((m) => m.module))
    return Array.from(unique).sort()
  })

  const languages = computed(() => {
    const unique = new Set(mappings.value.map((m) => m.lang))
    return Array.from(unique).sort()
  })

  const getLanguagesForModule = (module: string) => {
    return mappings.value
      .filter((m) => m.module === module)
      .map((m) => m.lang)
      .sort()
  }

  const fetchMappings = async (module?: string) => {
    loading.value = true
    error.value = null
    try {
      mappings.value = await translationService.getMappings(module)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch mappings'
    } finally {
      loading.value = false
    }
  }

  const downloadTemplate = async (module: string, lang: string) => {
    loading.value = true
    error.value = null
    try {
      const blob = await translationService.downloadTemplate({ module, lang })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${module}_${lang}_template.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to download template'
    } finally {
      loading.value = false
    }
  }

  const uploadFile = async (file: File, module: string, lang: string, isNewLanguage = false) => {
    loading.value = true
    error.value = null
    try {
      const response = await translationService.importTranslations(file, module, lang, isNewLanguage)
      jobStatus.value = null

      if (response.status === 'processing' && response.jobId) {
        jobStatus.value = {
          jobId: response.jobId,
          status: 'pending',
          steps: {
            parse: 'pending',
            validate: 'pending',
            github: 'pending',
            s3: 'pending',
            cdn: 'pending',
          },
          keysCount: response.keysCount,
          warnings: [],
          error: null,
        }
        await pollJobStatus(response.jobId)
      } else if (response.status === 'done') {
        jobStatus.value = {
          jobId: `sync-${Date.now()}`,
          status: 'done',
          steps: {
            parse: 'done',
            validate: 'done',
            github: 'done',
            s3: 'done',
            cdn: 'done',
          },
          keysCount: response.keysCount,
          warnings: response.warnings || [],
          error: null,
        }
      }

      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to upload file'
      throw err
    } finally {
      loading.value = false
    }
  }

  const pollJobStatus = async (jobId: string, interval = 2000, maxAttempts = 150) => {
    if (isPolling.value) return

    isPolling.value = true
    let attempts = 0

    return new Promise<void>((resolve) => {
      const timer = setInterval(async () => {
        attempts++
        try {
          const status = await translationService.getJobStatus(jobId)
          jobStatus.value = status

          if (status.status === 'done' || status.status === 'failed' || attempts >= maxAttempts) {
            clearInterval(timer)
            isPolling.value = false
            resolve()
          }
        } catch (err) {
          console.error('Error polling job status:', err)
          if (attempts >= maxAttempts) {
            clearInterval(timer)
            isPolling.value = false
            resolve()
          }
        }
      }, interval)
    })
  }

  return {
    mappings,
    loading,
    error,
    jobStatus,
    isPolling,
    modules,
    languages,
    getLanguagesForModule,
    fetchMappings,
    downloadTemplate,
    uploadFile,
    pollJobStatus,
  }
}

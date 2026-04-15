import axios, { AxiosInstance } from 'axios'
import type { MappingRecord, JobStatus, ImportResponse, TemplateOptions } from '@/types'

class TranslationService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: '/api/v1/translations',
      timeout: 30000,
    })
  }

  /**
   * Get list of available module + language mappings
   */
  async getMappings(module?: string): Promise<MappingRecord[]> {
    const response = await this.api.get('/mappings', {
      params: { module },
    })
    return response.data
  }

  /**
   * Download a locale template as .xlsx file
   */
  async downloadTemplate(options: TemplateOptions): Promise<Blob> {
    const response = await this.api.get('/template', {
      params: options,
      responseType: 'blob',
    })
    return response.data
  }

  /**
   * Upload a locale file (.xlsx or .csv)
   */
  async importTranslations(
    file: File,
    module: string,
    lang: string,
    isNewLanguage = false
  ): Promise<ImportResponse> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('module', module)
    formData.append('lang', lang)
    formData.append('isNewLanguage', String(isNewLanguage))

    const response = await this.api.post('/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }

  /**
   * Get status of an async import job
   */
  async getJobStatus(jobId: string): Promise<JobStatus> {
    const response = await this.api.get(`/status/${jobId}`)
    return response.data
  }

  /**
   * Get a specific locale JSON (redirects to CDN)
   */
  async getLocale(module: string, lang: string): Promise<Record<string, any>> {
    const response = await this.api.get(`/${module}/${lang}`)
    return response.data
  }
}

export default new TranslationService()

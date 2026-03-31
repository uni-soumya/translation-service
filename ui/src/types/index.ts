export interface MappingRecord {
  module: string
  lang: string
  commitSha: string
  updatedAt: string
  s3Path: string
}

export interface JobStatus {
  jobId: string
  status: 'pending' | 'validating' | 'committing' | 'publishing' | 'done' | 'failed'
  steps: {
    parse: 'pending' | 'in_progress' | 'done' | 'failed'
    validate: 'pending' | 'in_progress' | 'done' | 'failed'
    github: 'pending' | 'in_progress' | 'done' | 'failed'
    s3: 'pending' | 'in_progress' | 'done' | 'failed'
    cdn: 'pending' | 'in_progress' | 'done' | 'failed'
  }
  keysCount: number
  warnings: string[]
  error: string | null
}

export interface ImportResponse {
  status: 'done' | 'processing'
  jobId?: string
  commitSha?: string
  s3Path?: string
  keysCount: number
  warnings?: string[]
}

export interface TemplateOptions {
  module: string
  lang: string
}

export interface ValidationError {
  field: string
  message: string
}

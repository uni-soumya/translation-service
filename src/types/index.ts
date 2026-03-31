export interface MappingRecord {
  module: string;
  lang: string;
  s3Path: string;
  commitSha: string;
  updatedAt: Date;
}

export interface ValidationError {
  type: 'file' | 'row' | 'conversion' | 'schema';
  message: string;
  details?: unknown;
}

export interface ParsedRow {
  key: string;
  value: string;
  description?: string;
  rowNumber: number;
}

export interface JobStatus {
  jobId: string;
  status: 'pending' | 'validating' | 'committing' | 'publishing' | 'done' | 'failed';
  steps: {
    parse: 'pending' | 'done' | 'failed';
    validate: 'pending' | 'done' | 'failed';
    github: 'pending' | 'done' | 'failed';
    s3: 'pending' | 'done' | 'failed';
    cdn: 'pending' | 'done' | 'failed';
  };
  warnings: string[];
  error?: string;
  keysCount?: number;
  commitSha?: string;
  s3Path?: string;
  startedAt: Date;
}

export interface ImportRequest {
  module: string;
  lang: string;
  rows: ParsedRow[];
}

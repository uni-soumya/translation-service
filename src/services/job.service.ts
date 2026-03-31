import { JobStatus } from '../types/index.js';

export class JobService {
  private static jobs: Map<string, JobStatus> = new Map();

  static createJob(jobId: string): JobStatus {
    const job: JobStatus = {
      jobId,
      status: 'pending',
      steps: {
        parse: 'pending',
        validate: 'pending',
        github: 'pending',
        s3: 'pending',
        cdn: 'pending',
      },
      warnings: [],
      startedAt: new Date(),
    };
    this.jobs.set(jobId, job);
    return job;
  }

  static getJob(jobId: string): JobStatus | undefined {
    return this.jobs.get(jobId);
  }

  static updateJob(jobId: string, updates: Partial<JobStatus>): JobStatus | undefined {
    const job = this.jobs.get(jobId);
    if (!job) return undefined;
    Object.assign(job, updates);
    return job;
  }

  static updateStep(jobId: string, step: keyof JobStatus['steps'], status: 'pending' | 'done' | 'failed'): void {
    const job = this.jobs.get(jobId);
    if (job) {
      job.steps[step] = status;
    }
  }
}

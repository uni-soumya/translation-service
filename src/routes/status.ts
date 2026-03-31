import { FastifyInstance } from 'fastify';
import { JobService } from '../services/job.service.js';

export async function statusRoute(app: FastifyInstance) {
  app.get<{ Params: { jobId: string } }>(
    '/api/v1/translations/status/:jobId',
    async (request, reply) => {
      const { jobId } = request.params;
      const job = JobService.getJob(jobId);

      if (!job) {
        return reply.code(404).send({ error: 'job_not_found' });
      }

      reply.send(job);
    }
  );
}

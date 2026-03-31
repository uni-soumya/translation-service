import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { MappingService } from '../services/mapping.service.js';

const querySchema = z.object({
  module: z.string().optional(),
});

export async function mappingsRoute(app: FastifyInstance) {
  app.get<{ Querystring: z.infer<typeof querySchema> }>(
    '/api/v1/translations/mappings',
    async (request, reply) => {
      const { module } = querySchema.parse(request.query);
      const mappings = MappingService.getMappings(module);
      reply.send(mappings);
    }
  );
}

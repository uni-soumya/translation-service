import { FastifyInstance } from 'fastify';
import { config } from '../config.js';
import { MappingService } from '../services/mapping.service.js';

export async function localesRoute(app: FastifyInstance) {
  app.get<{ Params: { module: string; lang: string } }>(
    '/api/v1/translations/:module/:lang',
    async (request, reply) => {
      const { module, lang } = request.params;
      const mappings = MappingService.getMappings(module);
      const mapping = mappings.find(m => m.lang === lang);

      if (!mapping) {
        return reply.code(404).send({
          error: 'not_found',
          message: `Locale ${module}/${lang} not found`,
        });
      }

      // Redirect to CDN URL
      const cdnUrl = `${config.CDN_BASE_URL}/locales/${module}/${lang}.json`;
      reply.redirect(302, cdnUrl);
    }
  );
}

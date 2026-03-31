import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { GitHubService } from '../services/github.service.js';
import { ConverterService } from '../services/converter.service.js';
import { ParserService } from '../services/parser.service.js';

const querySchema = z.object({
  module: z.string().min(1),
  lang: z.string().default('en'),
});

export async function templateRoute(app: FastifyInstance) {
  app.get<{ Querystring: z.infer<typeof querySchema> }>(
    '/api/v1/translations/template',
    async (request, reply) => {
      const { module, lang } = querySchema.parse(request.query);

      try {
        const baseLocale = await GitHubService.fetchBaseLocale(module);

        // If requesting a different language, try to fetch it; fallback to base structure
        let localeData = baseLocale;
        if (lang !== 'en') {
          try {
            const content = await GitHubService.fetchFile(module, lang);
            localeData = JSON.parse(content);
          } catch {
            // File doesn't exist; use base structure
            localeData = baseLocale;
          }
        }

        const rows = ConverterService.jsonToRows(localeData);
        const xlsx = ParserService.rowsToXlsx(rows);

        reply.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        reply.header('Content-Disposition', `attachment; filename="${module}_${lang}.xlsx"`);
        return reply.send(xlsx);
      } catch (error) {
        reply.code(404).send({
          error: 'template_not_found',
          message: `No base locale found for module '${module}'`,
        });
      }
    }
  );
}

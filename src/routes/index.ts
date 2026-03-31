import { FastifyInstance } from 'fastify';
import { templateRoute } from './template.js';
import { importRoute } from './import.js';
import { localesRoute } from './locales.js';
import { mappingsRoute } from './mappings.js';
import { statusRoute } from './status.js';

export async function registerRoutes(app: FastifyInstance) {
  await app.register(templateRoute);
  await app.register(importRoute);
  await app.register(localesRoute);
  await app.register(mappingsRoute);
  await app.register(statusRoute);
}

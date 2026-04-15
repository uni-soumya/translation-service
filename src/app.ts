import Fastify, { FastifyInstance } from 'fastify';
import fastifyMultipart from '@fastify/multipart';
import fastifyCors from '@fastify/cors';
import { registerRoutes } from './routes/index.js';
import { MappingService } from './services/mapping.service.js';

export async function createApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  // Register plugins
  app.register(fastifyCors);
  app.register(fastifyMultipart, { attachFieldsToBody: true });

  // Health check
  app.get('/health', async () => ({ status: 'ok' }));

  // Initialize mapping service (hydrate from GitHub)
  try {
    await MappingService.initialize();
  } catch (error) {
    console.error('⚠️  Failed to initialize mappings from GitHub:', error);
    console.error('Make sure GITHUB_TOKEN and GitHub repo are correctly configured');
  }

  // Register routes
  await registerRoutes(app);

  return app;
}

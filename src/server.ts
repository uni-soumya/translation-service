import { createApp } from './app.js';
import { config } from './config.js';

async function start() {
  try {
    const app = await createApp();
    await app.listen({ port: config.PORT, host: '0.0.0.0' });
    console.log(`
╔════════════════════════════════════════════════════════════╗
║  🎯 Translation Service                                    ║
║  Running on http://0.0.0.0:${config.PORT}                      ║
║                                                            ║
║  📚 API Routes:                                           ║
║  • GET /health                                            ║
║  • GET /api/v1/translations/template                     ║
║  • POST /api/v1/translations/import                      ║
║  • GET /api/v1/translations/mappings                     ║
║  • GET /api/v1/translations/status/:jobId                ║
║  • GET /api/v1/translations/:module/:lang                ║
╚════════════════════════════════════════════════════════════╝
    `);
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

start();

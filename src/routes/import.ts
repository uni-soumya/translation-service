import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { ParserService } from '../services/parser.service.js';
import { ValidatorService } from '../services/validator.service.js';
import { ConverterService } from '../services/converter.service.js';
import { GitHubService } from '../services/github.service.js';
import { S3Service } from '../services/s3.service.js';
import { MappingService } from '../services/mapping.service.js';
import { JobService } from '../services/job.service.js';

const bodySchema = z.object({
  module: z.string().min(1),
  lang: z.string().min(1),
});

export async function importRoute(app: FastifyInstance) {
  app.post<{ Body: z.infer<typeof bodySchema> }>(
    '/api/v1/translations/import',
    async (request, reply) => {
      const { module, lang } = bodySchema.parse({
        module: request.body?.module,
        lang: request.body?.lang,
      });

      try {
        const data = await request.file();
        if (!data) {
          return reply.code(400).send({
            error: 'validation_failed',
            details: ['No file provided'],
          });
        }

        const buffer = await data.toBuffer();
        const mimeType = data.mimetype;

        // Stage 1: File validation
        const fileErrors = ValidatorService.validateFileFormat(buffer, mimeType);
        if (fileErrors.length > 0) {
          return reply.code(400).send({ error: 'validation_failed', details: fileErrors });
        }

        // Parse file
        let rows;
        try {
          rows = ParserService.parseFile(buffer, data.filename);
        } catch (e) {
          return reply.code(400).send({ error: 'parse_failed', details: String(e) });
        }

        // Stage 2: Row validation
        const rowErrors = ValidatorService.validateRows(rows);
        const blockingErrors = rowErrors.filter(e => e.type === 'row');
        if (blockingErrors.length > 0) {
          return reply.code(400).send({ error: 'validation_failed', details: blockingErrors });
        }

        // Stage 3: Convert
        const json = ConverterService.rowsToJson(rows);
        const uploadedKeys = ConverterService.extractKeys(json);

        // Stage 4: Schema diff warnings
        let warnings: string[] = [];
        try {
          const baseLocale = await GitHubService.fetchBaseLocale(module);
          const baselineKeys = ConverterService.extractKeys(baseLocale);
          warnings = ValidatorService.validateSchemaDiff(uploadedKeys, baselineKeys);
        } catch {
          warnings.push('Could not compare with base locale en.json');
        }

        // Check if this is a large file (async)
        const isAsync = rows.length >= 500;

        if (isAsync) {
          // Return 202 with job ID
          const jobId = randomUUID();
          const job = JobService.createJob(jobId);
          job.keysCount = rows.length;
          job.warnings = warnings;

          // Run async import in background
          (async () => {
            try {
              JobService.updateStep(jobId, 'github', 'pending');
              const commitSha = await GitHubService.commitFile(
                module,
                lang,
                json,
                `chore(i18n): update ${lang} for ${module} [skip ci]`
              );
              JobService.updateStep(jobId, 'github', 'done');
              job.commitSha = commitSha;

              JobService.updateStep(jobId, 's3', 'pending');
              const s3Path = await S3Service.uploadLocale(module, lang, json);
              JobService.updateStep(jobId, 's3', 'done');
              job.s3Path = s3Path;

              JobService.updateStep(jobId, 'cdn', 'pending');
              try {
                await S3Service.invalidateCache(module, lang);
                JobService.updateStep(jobId, 'cdn', 'done');
              } catch {
                // Retry 2 more times
                for (let i = 0; i < 2; i++) {
                  try {
                    await new Promise(r => setTimeout(r, 1000));
                    await S3Service.invalidateCache(module, lang);
                    JobService.updateStep(jobId, 'cdn', 'done');
                    break;
                  } catch {
                    if (i === 1) {
                      JobService.updateJob(jobId, {
                        status: 'failed',
                        error: 'CDN invalidation failed',
                      });
                    }
                  }
                }
              }

              MappingService.updateMapping(module, lang, commitSha);
              JobService.updateJob(jobId, { status: 'done' });
            } catch (error) {
              JobService.updateJob(jobId, {
                status: 'failed',
                error: String(error),
              });
            }
          })();

          return reply.code(202).send({
            jobId,
            status: 'processing',
            keysCount: rows.length,
            warnings,
          });
        }

        // Sync import (< 500 keys)
        const commitSha = await GitHubService.commitFile(
          module,
          lang,
          json,
          `chore(i18n): update ${lang} for ${module} [skip ci]`
        );
        const s3Path = await S3Service.uploadLocale(module, lang, json);

        try {
          await S3Service.invalidateCache(module, lang);
        } catch {
          // CDN error doesn't fail the response
          console.warn('CDN invalidation failed, but upload was successful');
        }

        MappingService.updateMapping(module, lang, commitSha);

        reply.code(200).send({
          status: 'done',
          commitSha,
          s3Path,
          keysCount: rows.length,
          warnings,
        });
      } catch (error) {
        reply.code(500).send({
          error: 'internal_error',
          message: String(error),
        });
      }
    }
  );
}

import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production']).default('development'),

  // GitHub
  GITHUB_OWNER: z.string().min(1),
  GITHUB_REPO: z.string().min(1),
  GITHUB_TOKEN: z.string().min(1),
  GITHUB_BRANCH: z.string().default('main'),

  // AWS S3 (optional)
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_FOLDER: z.string().default('locales'),

  // CloudFront (optional)
  CLOUDFRONT_DISTRIBUTION_ID: z.string().optional(),
  CDN_BASE_URL: z.string().url().optional(),

  // Limits
  MAX_FILE_SIZE_MB: z.coerce.number().default(10),
  MAX_ROWS: z.coerce.number().default(50000),
});

export const config = envSchema.parse(process.env);

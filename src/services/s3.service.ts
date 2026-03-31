import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';
import { config } from '../config.js';

export class S3Service {
  private static s3 = new S3Client({ region: config.AWS_REGION });
  private static cf = new CloudFrontClient({ region: config.AWS_REGION });

  /**
   * Upload JSON to S3
   */
  static async uploadLocale(module: string, lang: string, content: Record<string, any>): Promise<string> {
    const key = `${config.S3_FOLDER}/${module}/${lang}.json`;
    const body = JSON.stringify(content);

    await this.s3.send(
      new PutObjectCommand({
        Bucket: config.S3_BUCKET,
        Key: key,
        Body: body,
        ContentType: 'application/json',
        CacheControl: 'max-age=3600',
      })
    );

    return key;
  }

  /**
   * Invalidate CloudFront cache
   */
  static async invalidateCache(module: string, lang: string): Promise<void> {
    const path = `/${config.S3_FOLDER}/${module}/${lang}.json`;

    await this.cf.send(
      new CreateInvalidationCommand({
        DistributionId: config.CLOUDFRONT_DISTRIBUTION_ID,
        InvalidationBatch: {
          Paths: { Quantity: 1, Items: [path] },
          CallerReference: `${Date.now()}`,
        },
      })
    );
  }
}

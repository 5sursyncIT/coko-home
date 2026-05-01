import { S3Client } from '@aws-sdk/client-s3';

let _r2: S3Client | null = null;

export function r2(): S3Client {
  if (_r2) return _r2;
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error('R2 credentials not configured');
  }
  _r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
  return _r2;
}

export const R2_BUCKET = process.env.R2_BUCKET ?? '';
export const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL ?? '';

export function publicImageUrl(key: string): string {
  return `${R2_PUBLIC_URL}/${key}`;
}

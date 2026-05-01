import { NextRequest, NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { r2, R2_BUCKET, R2_PUBLIC_URL, publicImageUrl } from '@/lib/r2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE = 10 * 1024 * 1024;

const VARIANTS = [
  { suffix: '1600', width: 1600 },
  { suffix: '800', width: 800 },
  { suffix: '400', width: 400 },
] as const;

function isR2Configured(): boolean {
  return Boolean(R2_BUCKET && R2_PUBLIC_URL && process.env.R2_ACCOUNT_ID);
}

async function processVariant(buffer: Buffer, width: number): Promise<Buffer> {
  return sharp(buffer)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
}

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_form' } },
      { status: 400 },
    );
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: { code: 'no_file', message: 'Aucun fichier reçu.' } },
      { status: 400 },
    );
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_type', message: 'Formats acceptés : JPEG, PNG, WebP.' },
      },
      { status: 400 },
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { ok: false, error: { code: 'file_too_large', message: 'Fichier > 10 MB.' } },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const id = randomBytes(8).toString('hex');

  // Production / R2 configuré → upload R2.
  if (isR2Configured()) {
    const client = r2();
    const variants = await Promise.all(
      VARIANTS.map(async (v) => {
        const out = await processVariant(buffer, v.width);
        const key = `products/${id}-${v.suffix}.webp`;
        await client.send(
          new PutObjectCommand({
            Bucket: R2_BUCKET,
            Key: key,
            Body: out,
            ContentType: 'image/webp',
            CacheControl: 'public, max-age=31536000, immutable',
          }),
        );
        return { width: v.width, url: publicImageUrl(key) };
      }),
    );
    const main = variants.find((v) => v.width === 800) ?? variants[0]!;
    return NextResponse.json({ ok: true, data: { url: main.url, variants } });
  }

  // Prod sans R2 → erreur explicite (pas de fallback prod sur le filesystem).
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'r2_not_configured',
          message: 'Cloudflare R2 non configuré (variables R2_*).',
        },
      },
      { status: 503 },
    );
  }

  // Dev sans R2 → fallback local dans public/uploads/products/.
  const dir = join(process.cwd(), 'public', 'uploads', 'products');
  await mkdir(dir, { recursive: true });
  const variants = await Promise.all(
    VARIANTS.map(async (v) => {
      const out = await processVariant(buffer, v.width);
      const filename = `${id}-${v.suffix}.webp`;
      await writeFile(join(dir, filename), out);
      return { width: v.width, url: `/uploads/products/${filename}` };
    }),
  );
  const main = variants.find((v) => v.width === 800) ?? variants[0]!;
  return NextResponse.json({ ok: true, data: { url: main.url, variants } });
}

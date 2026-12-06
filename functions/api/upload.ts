import { jsonResponse, verifyAdminToken, type PagesContext } from '../_lib/types';

const MAX_DATA_URL_LENGTH = 3 * 1024 * 1024;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function randomHex(byteCount: number): string {
  const buf = new Uint8Array(byteCount);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const isAdmin = await verifyAdminToken(request.headers.get('Authorization'), env);
  if (!isAdmin) {
    return jsonResponse({ error: 'Unauthorized: verified admin credentials required.' }, 403);
  }

  if (!env.THUMBS_BUCKET) {
    return jsonResponse(
      {
        error:
          'Cloudflare image storage is not bound yet. Enable Firebase Storage or bind an R2 bucket named THUMBS_BUCKET in Cloudflare Pages settings.',
      },
      503
    );
  }

  let body: { dataUrl?: unknown };
  try {
    body = (await request.json()) as { dataUrl?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request payload.' }, 400);
  }

  if (typeof body?.dataUrl !== 'string' || body.dataUrl.length > MAX_DATA_URL_LENGTH) {
    return jsonResponse({ error: 'Invalid or oversized image payload.' }, 400);
  }

  const match = body.dataUrl.match(/^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return jsonResponse(
      { error: 'Unsupported image format. Please upload WebP, JPEG, or PNG.' },
      400
    );
  }

  const mimeType = match[1];
  const base64Data = match[2];

  let bytes: Uint8Array;
  try {
    const binary = atob(base64Data);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
  } catch {
    return jsonResponse({ error: 'Malformed base64 image data.' }, 400);
  }

  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return jsonResponse({ error: 'Image exceeds 2MB size limit after compression.' }, 413);
  }

  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/jpeg' ? 'jpg' : 'webp';
  const fileName = `thumb_${Date.now()}_${randomHex(6)}.${ext}`;

  await env.THUMBS_BUCKET.put(fileName, bytes, {
    httpMetadata: { contentType: mimeType },
  });

  return jsonResponse({ url: `/uploads/${fileName}` }, 201);
}

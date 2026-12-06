import type { PagesContext } from '../_lib/types';

const SAFE_UPLOAD_FILENAME = /^thumb_[0-9]+_[a-f0-9]+\.(?:webp|jpg|png)$/;

function contentTypeFromFilename(fileName: string): string {
  if (fileName.endsWith('.png')) return 'image/png';
  if (fileName.endsWith('.jpg')) return 'image/jpeg';
  return 'image/webp';
}

export async function onRequestGet(context: PagesContext<{ file: string }>): Promise<Response> {
  const { env, params } = context;
  const fileName = params?.file || '';

  if (!SAFE_UPLOAD_FILENAME.test(fileName)) {
    return new Response('Invalid file name', { status: 400 });
  }

  if (!env.THUMBS_BUCKET) {
    return new Response('Storage not configured', { status: 404 });
  }

  const object = await env.THUMBS_BUCKET.get(fileName);
  if (!object) {
    return new Response('Not found', { status: 404 });
  }

  const contentType = object.httpMetadata?.contentType || contentTypeFromFilename(fileName);

  return new Response(object.body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=604800, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

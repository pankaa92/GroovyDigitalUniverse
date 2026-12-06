import firebaseConfig from '../../firebase-applet-config.json';

export interface R2ObjectBodyLike {
  body: ReadableStream<Uint8Array> | ArrayBuffer | string;
  httpMetadata?: {
    contentType?: string;
  };
}

export interface R2BucketLike {
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | string | ReadableStream<Uint8Array>,
    options?: { httpMetadata?: { contentType?: string } }
  ): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
}

export interface CloudflareEnv {
  THUMBS_BUCKET?: R2BucketLike;
  FIREBASE_API_KEY?: string;
  ADMIN_EMAILS?: string;
}

export interface PagesContext<P extends Record<string, string> = Record<string, string>> {
  request: Request;
  env: CloudflareEnv;
  params: P;
}

interface LookupResponse {
  users?: Array<{
    localId?: string;
    email?: string;
    emailVerified?: boolean;
  }>;
}

const DEFAULT_ADMIN_EMAILS = ['gullygroovy@gmail.com', 'iampank3@gmail.com'];

export async function verifyAdminToken(
  authHeader: string | null,
  env: CloudflareEnv
): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return false;
  }

  const apiKey = env.FIREBASE_API_KEY || firebaseConfig.apiKey;
  const allowedAdmins = env.ADMIN_EMAILS
    ? env.ADMIN_EMAILS.split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    : DEFAULT_ADMIN_EMAILS;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) {
      return false;
    }
    const data = (await res.json()) as LookupResponse;
    const user = data.users?.[0];
    const normalizedEmail = user?.email?.trim().toLowerCase() ?? '';
    return Boolean(user && user.emailVerified === true && allowedAdmins.includes(normalizedEmail));
  } catch {
    return false;
  }
}

export function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

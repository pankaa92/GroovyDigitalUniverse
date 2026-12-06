import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Request, Response } from 'express';

const PORT = 3000;
const ADMIN_EMAILS = ['gullygroovy@gmail.com', 'iampank3@gmail.com'];

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as {
  apiKey: string;
  projectId: string;
};

const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

interface LookupResponse {
  users?: Array<{
    localId?: string;
    email?: string;
    emailVerified?: boolean;
  }>;
}

async function verifyAdminToken(authHeader: string | undefined): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return false;
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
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
    return Boolean(user && user.emailVerified === true && ADMIN_EMAILS.includes(normalizedEmail));
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '3mb' }));
  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

  app.post('/api/upload', async (req: Request, res: Response) => {
    const isAdmin = await verifyAdminToken(req.headers.authorization);
    if (!isAdmin) {
      res.status(403).json({ error: 'Unauthorized: verified admin credentials required.' });
      return;
    }

    const body = req.body as { dataUrl?: unknown };
    if (typeof body?.dataUrl !== 'string') {
      res.status(400).json({ error: 'Missing image dataUrl.' });
      return;
    }

    const match = body.dataUrl.match(/^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Unsupported image format. Please upload WebP, JPEG, or PNG.' });
      return;
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > 2 * 1024 * 1024) {
      res.status(413).json({ error: 'Image exceeds 2MB size limit after compression.' });
      return;
    }

    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/jpeg' ? 'jpg' : 'webp';
    const fileName = `thumb_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const destPath = path.join(uploadsDir, fileName);

    fs.writeFileSync(destPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Groovy Digital Universe server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

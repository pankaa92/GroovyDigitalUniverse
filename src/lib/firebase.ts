import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ADMIN_EMAIL,
  CATEGORY_DEFAULT_THUMBNAILS,
  PROJECT_CATEGORIES,
  PROJECT_CONSTRAINTS,
  type ProjectCategory,
  type ProjectFormInput,
  type ProjectItem,
} from '../types/project';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function checkIsAdminUser(
  uid: string | undefined,
  email: string | null | undefined,
  emailVerified: boolean | undefined
): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function toProjectItem(id: string, raw: Record<string, unknown>): ProjectItem {
  const created = raw.createdAt instanceof Timestamp ? raw.createdAt.toMillis() : Date.now();
  const updated = raw.updatedAt instanceof Timestamp ? raw.updatedAt.toMillis() : created;
  const category = PROJECT_CATEGORIES.includes(raw.category as ProjectCategory)
    ? (raw.category as ProjectCategory)
    : 'Other Projects';

  const rawTags = Array.isArray(raw.tags)
    ? raw.tags
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim().slice(0, PROJECT_CONSTRAINTS.TAG_MAX))
        .slice(0, PROJECT_CONSTRAINTS.TAGS_MAX_COUNT)
    : [];

  return {
    id,
    title: typeof raw.title === 'string' ? raw.title : 'Untitled Project',
    description: typeof raw.description === 'string' ? raw.description : '',
    url: typeof raw.url === 'string' ? raw.url : 'https://example.com',
    category,
    tags: rawTags,
    thumbnailUrl: typeof raw.thumbnailUrl === 'string' ? raw.thumbnailUrl : '',
    featured: Boolean(raw.featured),
    published: Boolean(raw.published),
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 0,
    ownerId: typeof raw.ownerId === 'string' ? raw.ownerId : '',
    createdAtMs: created,
    updatedAtMs: updated,
  };
}

export function sanitizeProjectPayload(input: ProjectFormInput): ProjectFormInput {
  const title = input.title.trim().slice(0, PROJECT_CONSTRAINTS.TITLE_MAX);
  const description = input.description.trim().slice(0, PROJECT_CONSTRAINTS.DESCRIPTION_MAX);
  const url = input.url.trim().slice(0, PROJECT_CONSTRAINTS.URL_MAX);
  const thumbnailUrl = input.thumbnailUrl.trim().slice(0, PROJECT_CONSTRAINTS.THUMBNAIL_MAX);

  if (title.length < PROJECT_CONSTRAINTS.TITLE_MIN) {
    throw new Error('Project title is required.');
  }
  if (description.length < PROJECT_CONSTRAINTS.DESCRIPTION_MIN) {
    throw new Error('Project description is required.');
  }
  if (!PROJECT_CONSTRAINTS.URL_PATTERN.test(url) || url.length < PROJECT_CONSTRAINTS.URL_MIN) {
    throw new Error('Please enter a valid website URL starting with https:// or http://.');
  }
  if (thumbnailUrl !== '' && !PROJECT_CONSTRAINTS.THUMBNAIL_PATTERN.test(thumbnailUrl)) {
    throw new Error('Thumbnail URL must start with https://, http://, or /.');
  }
  if (!PROJECT_CATEGORIES.includes(input.category)) {
    throw new Error('Please choose a valid project category.');
  }

  const cleanTags = input.tags
    .map((t) => t.trim().slice(0, PROJECT_CONSTRAINTS.TAG_MAX))
    .filter((t) => t.length >= PROJECT_CONSTRAINTS.TAG_MIN)
    .slice(0, PROJECT_CONSTRAINTS.TAGS_MAX_COUNT);

  const sortOrder = Math.max(
    PROJECT_CONSTRAINTS.SORT_MIN,
    Math.min(PROJECT_CONSTRAINTS.SORT_MAX, Math.round(Number(input.sortOrder) || 0))
  );

  return {
    title,
    description,
    url,
    category: input.category,
    tags: cleanTags,
    thumbnailUrl,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    sortOrder,
  };
}

export function subscribePublishedProjects(
  onData: (projects: ProjectItem[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'projects';
  const q = query(collection(db, path), where('published', '==', true), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => toProjectItem(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeAllProjects(
  onData: (projects: ProjectItem[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'projects';
  const q = query(collection(db, path), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => toProjectItem(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

function generateSafeProjectId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 8);
  const candidate = slug ? `${slug}-${suffix}` : `project-${suffix}`;
  return candidate.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function createProject(input: ProjectFormInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must be signed in as admin.');

  const clean = sanitizeProjectPayload(input);
  const projectId = generateSafeProjectId(clean.title);
  const path = `projects/${projectId}`;

  try {
    await setDoc(doc(db, 'projects', projectId), {
      ...clean,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(
  projectId: string,
  input: Partial<ProjectFormInput>,
  existing: ProjectItem
): Promise<void> {
  if (!PROJECT_CONSTRAINTS.ID_PATTERN.test(projectId)) {
    throw new Error('Invalid project ID.');
  }
  const merged = sanitizeProjectPayload({
    title: input.title ?? existing.title,
    description: input.description ?? existing.description,
    url: input.url ?? existing.url,
    category: input.category ?? existing.category,
    tags: input.tags ?? existing.tags,
    thumbnailUrl: input.thumbnailUrl ?? existing.thumbnailUrl,
    featured: input.featured ?? existing.featured,
    published: input.published ?? existing.published,
    sortOrder: input.sortOrder ?? existing.sortOrder,
  });

  const path = `projects/${projectId}`;
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      ...merged,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  if (!PROJECT_CONSTRAINTS.ID_PATTERN.test(projectId)) {
    throw new Error('Invalid project ID.');
  }
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function compressImageFile(file: File): Promise<{ blob: Blob; dataUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize image canvas.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL('image/webp', 0.84);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode image.'))),
      'image/webp',
      0.84
    );
  });

  return { blob, dataUrl };
}

export async function uploadProjectThumbnail(file: File): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in as admin before uploading thumbnails.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, or WebP).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Source image must be under 10MB.');
  }

  const { blob, dataUrl } = await compressImageFile(file);

  // Attempt Firebase Storage first, then fall back to authenticated Express /api/upload
  try {
    const fileRef = ref(storage, `project-thumbnails/${user.uid}/${Date.now()}.webp`);
    await uploadBytes(fileRef, blob, { contentType: 'image/webp' });
    return await getDownloadURL(fileRef);
  } catch {
    const token = await user.getIdToken();
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ dataUrl }),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error || 'Thumbnail upload failed.');
    }
    const payload = (await res.json()) as { url: string };
    return payload.url;
  }
}

export async function seedStarterProjects(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');

  const starter: ProjectFormInput[] = [
    {
      title: 'Aether AI Studio',
      description:
        'A multi-modal prompt engineering and workflow orchestration studio built for rapid prototyping and structured model evaluation.',
      url: 'https://ai.google.dev',
      category: 'AI Projects',
      tags: ['TypeScript', 'React', 'Gemini API', 'Tailwind'],
      thumbnailUrl: CATEGORY_DEFAULT_THUMBNAILS['AI Projects'],
      featured: true,
      published: true,
      sortOrder: 1,
    },
    {
      title: 'PulseOps Cloud Console',
      description:
        'Real-time SaaS telemetry and deployment cockpit designed for engineering teams shipping distributed web applications.',
      url: 'https://cloud.google.com',
      category: 'Web Applications',
      tags: ['React 19', 'Node.js', 'Firestore', 'Charts'],
      thumbnailUrl: CATEGORY_DEFAULT_THUMBNAILS['Web Applications'],
      featured: true,
      published: true,
      sortOrder: 2,
    },
    {
      title: 'HexForge Tactics',
      description:
        'Turn-based isometric sci-fi strategy game running in the browser with procedural maps and tactical AI opponents.',
      url: 'https://itch.io',
      category: 'Gaming Projects',
      tags: ['Canvas 2D', 'TypeScript', 'Pathfinding', 'WebAudio'],
      thumbnailUrl: CATEGORY_DEFAULT_THUMBNAILS['Gaming Projects'],
      featured: true,
      published: true,
      sortOrder: 3,
    },
    {
      title: 'Kinetix Architectural Group',
      description:
        'Editorial digital flagship for a modern architectural firm featuring full-bleed project monographs and inquiry workflows.',
      url: 'https://www.awwwards.com',
      category: 'Business Websites',
      tags: ['Next.js', 'Motion', 'Responsive UI', 'SEO'],
      thumbnailUrl: CATEGORY_DEFAULT_THUMBNAILS['Business Websites'],
      featured: false,
      published: true,
      sortOrder: 4,
    },
    {
      title: 'Spectrum Token Lab',
      description:
        'Interactive design-token contrast checker and Tailwind CSS theme generator built for frontend product engineers.',
      url: 'https://tailwindcss.com',
      category: 'Tools & Utilities',
      tags: ['Vite', 'WCAG AA', 'CSS Tokens', 'TypeScript'],
      thumbnailUrl: CATEGORY_DEFAULT_THUMBNAILS['Tools & Utilities'],
      featured: false,
      published: true,
      sortOrder: 5,
    },
    {
      title: 'Groovy Creator Archive',
      description:
        'Curated repository of experimental interactive shaders, micro-interactions, and digital brand explorations.',
      url: 'https://www.instagram.com/techwithgroovy/',
      category: 'Other Projects',
      tags: ['WebGL', 'Creative Coding', 'UI Craft'],
      thumbnailUrl: CATEGORY_DEFAULT_THUMBNAILS['Other Projects'],
      featured: false,
      published: true,
      sortOrder: 6,
    },
  ];

  const batch = writeBatch(db);
  starter.forEach((item) => {
    const id = generateSafeProjectId(item.title);
    batch.set(doc(db, 'projects', id), {
      ...item,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'projects');
  }
}

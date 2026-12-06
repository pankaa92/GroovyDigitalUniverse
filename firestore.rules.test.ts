/**
 * Security Rules Specification & Verification Suite for Groovy Digital Universe.
 * Documents the 12 adversarial payloads ("Dirty Dozen") defined in security_spec.md
 * that must fail with PERMISSION_DENIED against firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  title: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: '01-unauth-create',
    title: 'Unauthenticated user cannot create project',
    operation: 'create',
    path: '/projects/hack_1',
    auth: null,
    payload: { title: 'Evil App', published: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '02-non-admin-create',
    title: 'Non-admin authenticated user cannot create project',
    operation: 'create',
    path: '/projects/hack_2',
    auth: { uid: 'user123', email: 'visitor@example.com', email_verified: true },
    payload: { title: 'Unauthorized App', ownerId: 'user123' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '03-unverified-admin-spoof',
    title: 'Unverified admin email spoof is rejected',
    operation: 'create',
    path: '/projects/hack_3',
    auth: { uid: 'spoof1', email: 'gullygroovy@gmail.com', email_verified: false },
    payload: { title: 'Spoofed App', ownerId: 'spoof1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '04-public-get-draft',
    title: 'Public visitor cannot read unpublished draft',
    operation: 'get',
    path: '/projects/unpublished_draft_1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '05-public-list-unfiltered',
    title: 'Public visitor cannot list all projects without published == true filter',
    operation: 'list',
    path: '/projects',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '06-shadow-field-injection',
    title: 'Admin cannot inject undeclared shadow fields',
    operation: 'create',
    path: '/projects/shadow_1',
    auth: { uid: 'admin_uid', email: 'gullygroovy@gmail.com', email_verified: true },
    payload: { title: 'App', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '07-id-poisoning',
    title: 'Invalid document ID characters are rejected',
    operation: 'create',
    path: '/projects/bad$id!space',
    auth: { uid: 'admin_uid', email: 'gullygroovy@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '08-javascript-url-xss',
    title: 'Non-HTTP(S) javascript: URL scheme is rejected',
    operation: 'create',
    path: '/projects/xss_1',
    auth: { uid: 'admin_uid', email: 'gullygroovy@gmail.com', email_verified: true },
    payload: { url: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '09-owner-spoofing',
    title: 'Create cannot spoof ownerId different from auth.uid',
    operation: 'create',
    path: '/projects/owner_spoof',
    auth: { uid: 'admin_uid', email: 'gullygroovy@gmail.com', email_verified: true },
    payload: { ownerId: 'different_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '10-immutable-tamper',
    title: 'Update cannot modify immutable ownerId or createdAt',
    operation: 'update',
    path: '/projects/proj_1',
    auth: { uid: 'admin_uid', email: 'gullygroovy@gmail.com', email_verified: true },
    payload: { ownerId: 'new_owner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '11-unbounded-tags-exhaustion',
    title: 'Tags array exceeding 8 items is rejected',
    operation: 'create',
    path: '/projects/tags_dos',
    auth: { uid: 'admin_uid', email: 'gullygroovy@gmail.com', email_verified: true },
    payload: { tags: ['1', '2', '3', '4', '5', '6', '7', '8', '9'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '12-self-assigned-admin',
    title: 'Non-admin cannot register themselves in /admins collection',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];

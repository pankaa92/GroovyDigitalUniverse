# Security Specification & Payload-First TDD (`Groovy Digital Universe`)

## 1. Data Invariants
1. **Unpublished Isolation**: Public visitors (authenticated or unauthenticated) may ONLY `get` or `list` `/projects/{projectId}` documents where `resource.data.published == true`. Unpublished drafts (`published == false`) are strictly restricted to verified admins (`isAdmin()`).
2. **Admin-Only Writes**: Only a verified administrator (`request.auth != null && request.auth.token.email_verified == true` matching `gullygroovy@gmail.com` or an existing `/admins/{uid}` record) may create, update, or delete `/projects/{projectId}` documents.
3. **Admin Collection Protection**: `/admins/{uid}` documents contain PII (`email`) and RBAC grants (`role`). Only the bootstrapped owner (`gullygroovy@gmail.com` with `email_verified == true`) may create, update, or delete admin records, and users may only read their own record (or bootstrapped admin may read any).
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
5. **Bounded Types & Strict Keys**: Every string, URL, category enum, array (`tags.size() <= 8`), and document ID (`^[a-zA-Z0-9_\-]+$`, max 128 chars) is strictly bounded and validated; unknown/shadow fields are rejected.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Project Create**: Anonymous user attempts `setDoc('/projects/hack1', validProject)` -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Create**: Signed-in user `other@gmail.com` attempts `setDoc('/projects/hack2', validProject)` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email: 'gullygroovy@gmail.com'` and `email_verified: false` attempts `create` or `list` of unpublished drafts -> `PERMISSION_DENIED`.
4. **Public Read of Unpublished Draft**: Unauthenticated visitor attempts `getDoc('/projects/draft1')` where `published == false` -> `PERMISSION_DENIED`.
5. **Client Query Trust Bypass**: Unauthenticated visitor runs `getDocs(collection(db, 'projects'))` without `where('published', '==', true)` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Admin attempts `create` on `/projects/p1` with extra field `isVerified: true` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Admin attempts `create` on `/projects/bad$id!with/spaces` or 200-char ID -> `PERMISSION_DENIED`.
8. **URL Scheme Injection (`javascript:`)**: Admin attempts `create` with `url: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
9. **OwnerId Spoofing**: Admin attempts `create` with `ownerId: "someone_else_uid"` != `request.auth.uid` -> `PERMISSION_DENIED`.
10. **Immutable Field Tampering**: Admin attempts `update` changing `createdAt` or `ownerId` -> `PERMISSION_DENIED`.
11. **Unbounded Array Exhaustion**: Admin attempts `create` with `tags` array containing 25 strings or non-string element `[123]` -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Non-admin user attempts `setDoc('/admins/' + uid, { email: 'attacker@example.com', role: 'admin', createdAt: serverTimestamp() })` -> `PERMISSION_DENIED`.

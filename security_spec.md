# Security Specification — GramSetu CG Firestore Rules

## 1. Data Invariants
1. **Verified Identity Gate**: Every write across `/users`, `/households`, `/roads`, and `/emergencyAlerts` requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: `/users/{userId}` contains `email` and can only be read (`get`) or modified by the owning user (`request.auth.uid == userId`) or a verified admin. `list` on `/users` is restricted strictly to verified admins. Public/shared collections (`/households`, `/roads`, `/emergencyAlerts`) never store raw phone numbers or emails.
3. **Self-Role Escalation Prevention**: Users creating `/users/{userId}` must have `role in ['panchayat_operator', 'responder']` and cannot elevate themselves to `admin`, nor mutate `role` during updates.
4. **Immutable Authorship & Timestamps**: Every document enforces `createdBy == request.auth.uid`, `createdAt == request.time`, and `updatedAt == request.time` on creation, and keeps `createdBy`, `createdAt`, and `visibility` immutable on update while requiring `updatedAt == request.time`.
5. **Bounded Arrays & Strings**: All string fields have explicit `.size()` upper bounds, all document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and `/roads/{roadId}.path` is bounded to `2..100` coordinate maps.
6. **Terminal State Locking**: `/emergencyAlerts/{alertId}` cannot be updated once `existing().status == 'resolved'` unless modified by a verified admin.
7. **Secure List Queries**: `allow list` rules explicitly evaluate `resource.data.visibility == 'panchayat_shared'` without `get()` or `exists()` lookups.

## 2. "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Household Create**: `auth: null`, `create /households/h1` -> Denied by Master Verified Gate.
2. **Unverified Email Spoof**: `auth: { uid: 'u1', token: { email: 'amanramteke407@gmail.com', email_verified: false } }`, `get /users/other` -> Denied (`email_verified == true` enforced).
3. **Shadow Field Injection on Create**: `create /households/h1` with extra field `isVerified: true` -> Denied by `keys().hasOnly(...)`.
4. **Authorship Spoofing**: `create /households/h1` with `createdBy: 'victim_uid'` when `auth.uid == 'attacker_uid'` -> Denied by `incoming().createdBy == request.auth.uid`.
5. **Self-Role Escalation**: `create /users/u1` with `role: 'admin'` -> Denied by `role in ['panchayat_operator', 'responder']`.
6. **PII Blanket Read**: `auth.uid == 'u2'`, `get /users/u1` -> Denied (`isOwner(u1)` fails).
7. **ID Poisoning**: `create /households/invalid$id!1500chars...` -> Denied by `isValidId()`.
8. **Denial-of-Wallet Oversized String**: `create /households/h2` with `landmark` of 5,000 chars -> Denied by `landmark.size() <= 160`.
9. **Unbounded Polyline Array**: `create /roads/r1` with `path` of 250 points -> Denied by `path.size() <= 100`.
10. **Client Timestamp Tampering**: `create /roads/r2` with backdated `createdAt` (`!= request.time`) -> Denied by `incoming().createdAt == request.time`.
11. **Tier-2 Privilege Bypass on Road Update**: Non-owner verified operator tries to overwrite `title` or `createdBy` on `/roads/r1` -> Denied by `affectedKeys().hasOnly(['condition', 'updatedAt'])`.
12. **Terminal State Re-opening**: Non-admin tries to change `/emergencyAlerts/a1` from `status: 'resolved'` back to `'active'` -> Denied by `existing().status != 'resolved'`.

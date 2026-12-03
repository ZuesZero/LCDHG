# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. Every document in `site_entries/{entryId}` MUST match `isValidId(entryId)` (`^[a-zA-Z0-9_\-]+$`, length <= 128) and have `data.id == entryId`.
2. Public visitors (`get` and `list`) may read ONLY public website configuration entries (`isPublic == true` for `list`), with zero PII stored in `site_entries`.
3. Only a verified administrator (`isAdmin()`: signed in with `email_verified == true` and either `email == 'luis.delarosacosio@gmail.com'` or an existing `/admins/{uid}` record) may `create`, `update`, or `delete` documents in `site_entries`.
4. `updatedByUid` MUST equal `request.auth.uid` on every write, `createdAt` MUST equal `request.time` on create and remain immutable on update, and `updatedAt` MUST equal `request.time` on every write.
5. No shadow fields or oversized strings (`storageKey <= 160`, `kind` in explicit allowlist, `payload is map`).
6. `/admins/{adminId}` is readable only by its own authenticated user or bootstrapped admin, and cannot be self-created by non-admin users.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated create** on `/site_entries/brand_logo` (`request.auth == null`).
2. **Unverified email admin spoof**: `email == 'luis.delarosacosio@gmail.com'` with `email_verified == false`.
3. **Non-admin verified user write**: `email == 'attacker@example.com'`, `email_verified == true` writing to `/site_entries/brand_logo`.
4. **Shadow field injection** on create: adding `isVerified: true` to `/site_entries/brand_logo`.
5. **Shadow field injection** on update: mutating `createdAt` or adding `extraField: 1`.
6. **ID poisoning**: document ID `../../../evil` or >128 chars in `/site_entries/{entryId}`.
7. **Mismatched `id` field**: creating `/site_entries/brand_logo` with `data.id = 'other_id'`.
8. **Identity spoofing**: setting `updatedByUid` to a different UID than `request.auth.uid`.
9. **Timestamp forgery**: setting `createdAt` or `updatedAt` to a client timestamp instead of `request.time`.
10. **Invalid `kind` enum**: `kind: "arbitrary_script"` outside the allowlist.
11. **Non-public list scraping attempt**: listing documents where `isPublic == false` without explicit `where('isPublic', '==', true)` query filter.
12. **Privilege escalation**: non-admin attempting to create `/admins/{uid}` with `role: "admin"`.

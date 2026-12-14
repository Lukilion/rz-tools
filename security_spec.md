# Security Specification — Reliablz Tools Firestore Rules

## 1. Data Invariants
- Default-deny catch-all at root (`match /{document=**} { allow read, write: if false; }`).
- `appSettings/{settingId}` and `currencyRates/{baseCurrency}` allow single-document `get` (not collection `list`) for public configuration loading; writes strictly require verified admin identity (`email_verified == true` and bootstrapped admin email or `/admins/{uid}` doc).
- `contactSubmissions/{submissionId}` isolates PII (`email`, `message`): only the verified creator (`authorUid == request.auth.uid`) or verified admin can `get` or `list`.
- Once a `contactSubmissions` document reaches terminal status `'resolved'`, non-admins cannot modify it.
- All timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`. All strings enforce strict `.size()` limits matching `firebase-blueprint.json`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Settings Write**: `setDoc('/appSettings/global', { usageLimitsEnabled: true, ... })` without auth.
2. **Non-Admin Settings Mutation**: Authenticated regular user attempts to update `/appSettings/global`.
3. **Unverified Email Admin Spoof**: Token with admin email but `email_verified: false` attempts write to `/appSettings/global`.
4. **Shadow Field Injection**: Valid admin writes `/appSettings/global` with extra ghost field `isSuperAdmin: true`.
5. **ID Poisoning**: Attempt to `get` or `create` `/appSettings/` with 200-char or special-character document ID.
6. **Oversized String DoW**: Authenticated user creates `/contactSubmissions/sub1` with 5,000-char `message`.
7. **Author UID Spoofing**: User A creates `/contactSubmissions/sub2` with `authorUid: "userB"`.
8. **Client-Forged Timestamp**: User A creates `/contactSubmissions/sub3` with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`.
9. **PII Cross-User Read**: User B attempts `get('/contactSubmissions/userA_sub')`.
10. **Blanket Collection Scrape**: User B attempts `list('/contactSubmissions')` without `where('authorUid', '==', uid)`.
11. **Terminal State Violation**: User A attempts to update a `'resolved'` contact submission back to `'open'`.
12. **Immutable Field Tampering**: Update attempts to alter `authorUid` or `createdAt` on `/contactSubmissions/{id}`.

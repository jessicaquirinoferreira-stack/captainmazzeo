# Security Specification — Capitan Mazzeo

## 1. Data Invariants
1. **Unpublished Draft Isolation**: Any article with `status != 'published'` (`draft` or `archived`) MUST NEVER be readable or listable by unauthenticated readers or non-admin users.
2. **Strict Schema Enforcement (Anti-Shadow-Write)**: Every document write across all collections (`articles`, `categories`, `authors`, `settings`, `newsletter_subscribers`, `social_connections`, `admins`) validates exact allowed keys via `hasAll` and `hasOnly` plus `affectedKeys().hasOnly(...)` on updates.
3. **PII Isolation**: Subscriber emails (`newsletter_subscribers`) and admin profiles (`admins`) are never publicly readable or listable. Public `authors` profiles contain zero PII (no emails, phones, or addresses).
4. **Token & Secret Isolation**: Meta Graph API access tokens (`FACEBOOK_APP_SECRET`, Page Access Tokens, Instagram tokens) NEVER enter Firestore; `social_connections` stores only non-secret display metadata and is accessible strictly to verified admins.
5. **Email Spoofing Guard**: Email-based admin verification strictly requires `request.auth.token.email_verified == true`.
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` are strictly validated against `request.time`; `createdAt` and `createdByUid` are immutable after creation.
7. **Path Variable Hardening**: Every single-document target enforces `isValidId(docId)` (`^[a-zA-Z0-9_-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Article Create**: `{ ..., isAdminOverride: true }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
2. **Spoofed Admin Email with `email_verified: false`**: Token `{ email: 'admin@x.com', email_verified: false }` attempting article write -> `PERMISSION_DENIED`.
3. **Unauthenticated Draft Read**: Anonymous `get` or `list` on `/articles/draft-1` where `status == 'draft'` -> `PERMISSION_DENIED`.
4. **Oversized ID Poisoning**: Creating `/articles/` with 500-char document ID or invalid characters (`../etc`) -> `PERMISSION_DENIED` (blocked by `isValidId`).
5. **Newsletter PII Scraping**: Non-admin attempting `list` or `get` on `/newsletter_subscribers` -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Article create with `createdAt` set to past/future client timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
7. **Immutable Field Tampering**: Admin or user attempting to mutate `createdByUid` or `createdAt` on article update -> `PERMISSION_DENIED`.
8. **Type Poisoning on Update**: Updating `readingTime` to a string `"5 min"` or `views` to `-100` -> `PERMISSION_DENIED` (blocked by `isValidArticle`).
9. **Self-Assigned Admin Escalation**: Non-admin user creating `/admins/{ownUid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
10. **Social Token Injection**: Attempting to add `accessToken` field into `/social_connections/facebook` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
11. **Malformed Slug Injection**: Creating category or article with uppercase/special characters in `slug` (`"Politica Geral!"`) -> `PERMISSION_DENIED` (blocked by regex).
12. **Blanket Unauthenticated Settings Mutation**: Non-admin attempting to update `/settings/general` -> `PERMISSION_DENIED`.

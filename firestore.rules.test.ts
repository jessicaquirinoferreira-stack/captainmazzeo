/**
 * Security Rules Verification Specification for Capitan Mazzeo
 * Maps the Dirty Dozen adversarial payloads to expected PERMISSION_DENIED outcomes.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Shadow Field Injection on Article Create',
    collection: 'articles/art-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    payload: { title: 'Test', isAdminOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Email Spoofing with email_verified=false',
    collection: 'articles/art-1',
    operation: 'create',
    auth: { uid: 'attacker', email: 'admin@x.com', email_verified: false },
    payload: { title: 'Spoofed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Unauthenticated Draft Article Read',
    collection: 'articles/draft-1',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Path Variable ID Poisoning',
    collection: 'articles/' + 'a'.repeat(200),
    operation: 'create',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Newsletter PII List Scraping',
    collection: 'newsletter_subscribers',
    operation: 'list',
    auth: { uid: 'reader-1', email: 'reader@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Client Timestamp Forgery',
    collection: 'articles/art-2',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Immutable createdByUid Tampering',
    collection: 'articles/art-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    payload: { createdByUid: 'another-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Type Poisoning on Update',
    collection: 'articles/art-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    payload: { readingTime: 'invalid-string', views: -10 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins/attacker-uid',
    operation: 'create',
    auth: { uid: 'attacker-uid', email: 'attacker@evil.com', email_verified: true },
    payload: { email: 'attacker@evil.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Secret Token Injection in social_connections',
    collection: 'social_connections/facebook',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    payload: { platform: 'facebook', connected: true, accessToken: 'secret-token' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Malformed Slug Injection',
    collection: 'categories/cat-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'jonasweb2rj@gmail.com', email_verified: true },
    payload: { name: 'Política', slug: 'Politica Inválida!' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Unauthenticated Settings Mutation',
    collection: 'settings/general',
    operation: 'update',
    auth: null,
    payload: { siteName: 'Hacked' },
    expected: 'PERMISSION_DENIED',
  },
];

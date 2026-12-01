import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { getApps, getApp, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import {
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_SETTINGS,
} from './src/data/seedContent.ts';
import type {
  Article,
  Author,
  Category,
  SiteSettings,
  SocialFeedItem,
} from './src/types/portal.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const GRAPH_VERSION = (process.env.FACEBOOK_GRAPH_VERSION || 'v21.0').trim();
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Initialize Firebase Admin ONLY for verifyIdToken (requires no IAM, works on Starter Tier)
let firebaseProjectId = '';
try {
  const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    if (raw && typeof raw.projectId === 'string' && raw.projectId !== 'remixed-project-id') {
      firebaseProjectId = raw.projectId;
    }
  }
} catch {
  firebaseProjectId = '';
}

if (firebaseProjectId) {
  if (!getApps().length) {
    initializeApp({ projectId: firebaseProjectId });
  } else {
    getApp();
  }
}

function getAppUrl(req?: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl;
  }
  if (req) {
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
    const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
    return `${proto}://${host}`.replace(/\/+$/, '');
  }
  return `http://localhost:${PORT}`;
}

// ---------------------------------------------------------------------------
// Admin Authentication (Server-side scrypt + HMAC Bearer + Firebase ID Token)
// ---------------------------------------------------------------------------
interface ClaimedAdmin {
  email: string;
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

let claimedAdmin: ClaimedAdmin | null = null;

function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim());
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function signToken(payload: Record<string, unknown>, ttlSeconds = 60 * 60 * 12): string {
  const data = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!safeEqualText(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  adminUser?: {
    email: string;
    method: 'bearer' | 'firebase';
  };
}

async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Token ausente.' });
    return;
  }

  // 1. Check server-issued HMAC Bearer token
  const session = verifySignedToken(token);
  if (session && session.type === 'admin_session' && typeof session.email === 'string') {
    req.adminUser = { email: session.email, method: 'bearer' };
    next();
    return;
  }

  // 2. Check Firebase ID Token via verifyIdToken (requires no IAM)
  if (firebaseProjectId) {
    try {
      const decoded = await getAdminAuth().verifyIdToken(token);
      const email = (decoded.email || '').toLowerCase();
      const allowedEmails = new Set([
        'jonasweb2rj@gmail.com',
        'admin@x.com',
        ...(process.env.ADMIN_EMAIL ? [process.env.ADMIN_EMAIL.trim().toLowerCase()] : []),
        ...(claimedAdmin ? [claimedAdmin.email.toLowerCase()] : []),
      ]);
      if (decoded.email_verified === true && allowedEmails.has(email)) {
        req.adminUser = { email, method: 'firebase' };
        next();
        return;
      }
    } catch {
      // Fall through to 401
    }
  }

  res.status(401).json({ error: 'Sessão inválida ou expirada.' });
}

// ---------------------------------------------------------------------------
// Server-Side CMS Store (mirrors seed data when Firestore is unseeded/local)
// ---------------------------------------------------------------------------
const cmsStore: {
  articles: Article[];
  categories: Category[];
  authors: Author[];
  settings: SiteSettings;
} = {
  articles: structuredClone(SEED_ARTICLES),
  categories: structuredClone(SEED_CATEGORIES),
  authors: structuredClone(SEED_AUTHORS),
  settings: structuredClone(SEED_SETTINGS),
};

// ---------------------------------------------------------------------------
// Meta Graph API Token Store (Tokens remain strictly server-side + AES-256-GCM)
// ---------------------------------------------------------------------------
interface MetaConnectionInternal {
  connected: boolean;
  accountId: string;
  accountName: string;
  username?: string;
  profilePictureUrl?: string;
  linkedPageName?: string;
  accessToken: string;
  connectedAt: string;
}

const META_STORE_DIR = path.resolve(process.cwd(), '.data');
const META_STORE_FILE = path.resolve(META_STORE_DIR, 'meta-connections.enc');

function getMetaEncryptionKey(): Buffer | null {
  const source =
    process.env.META_TOKEN_ENCRYPTION_KEY?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.FACEBOOK_APP_SECRET?.trim() ||
    '';
  if (!source) return null;
  return crypto.createHash('sha256').update(`capitan-mazzeo-meta-v1:${source}`).digest();
}

function sanitizeMetaImageUrl(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim().slice(0, 1000);
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

const socialStore: {
  facebook: MetaConnectionInternal | null;
  instagram: MetaConnectionInternal | null;
  feedCache: { fetchedAt: number; items: SocialFeedItem[] };
} = {
  facebook:
    process.env.FACEBOOK_PAGE_ID && process.env.FACEBOOK_PAGE_ACCESS_TOKEN
      ? {
          connected: true,
          accountId: process.env.FACEBOOK_PAGE_ID.trim(),
          accountName: process.env.FACEBOOK_PAGE_NAME?.trim() || 'Capitan Mazzeo Page',
          accessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN.trim(),
          connectedAt: new Date().toISOString(),
        }
      : null,
  instagram:
    process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID && process.env.FACEBOOK_PAGE_ACCESS_TOKEN
      ? {
          connected: true,
          accountId: process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID.trim(),
          accountName: process.env.INSTAGRAM_BUSINESS_NAME?.trim() || 'Capitan Mazzeo',
          username: process.env.INSTAGRAM_USERNAME?.trim() || 'capitanmazzeo',
          linkedPageName: process.env.FACEBOOK_PAGE_NAME?.trim() || undefined,
          accessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN.trim(),
          connectedAt: new Date().toISOString(),
        }
      : null,
  feedCache: { fetchedAt: 0, items: [] },
};

function persistSocialStore(): void {
  const key = getMetaEncryptionKey();
  if (!key) return;
  try {
    fs.mkdirSync(META_STORE_DIR, { recursive: true });
    if (!socialStore.facebook && !socialStore.instagram) {
      if (fs.existsSync(META_STORE_FILE)) {
        fs.unlinkSync(META_STORE_FILE);
      }
      return;
    }
    const plaintext = JSON.stringify({
      facebook: socialStore.facebook,
      instagram: socialStore.instagram,
    });
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    const payload = JSON.stringify({
      v: 1,
      iv: iv.toString('base64url'),
      tag: tag.toString('base64url'),
      data: encrypted.toString('base64url'),
    });
    fs.writeFileSync(META_STORE_FILE, payload, { mode: 0o600 });
  } catch {
    // Non-fatal persistence error
  }
}

function loadPersistedSocialStore(): void {
  const key = getMetaEncryptionKey();
  if (!key || !fs.existsSync(META_STORE_FILE)) return;
  try {
    const raw = JSON.parse(fs.readFileSync(META_STORE_FILE, 'utf8')) as {
      v?: number;
      iv?: string;
      tag?: string;
      data?: string;
    };
    if (raw?.v !== 1 || !raw.iv || !raw.tag || !raw.data) return;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(raw.iv, 'base64url')
    );
    decipher.setAuthTag(Buffer.from(raw.tag, 'base64url'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(raw.data, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    const parsed = JSON.parse(decrypted) as {
      facebook?: MetaConnectionInternal | null;
      instagram?: MetaConnectionInternal | null;
    };
    if (parsed.facebook?.connected && parsed.facebook.accessToken && !socialStore.facebook) {
      socialStore.facebook = parsed.facebook;
    }
    if (parsed.instagram?.connected && parsed.instagram.accessToken && !socialStore.instagram) {
      socialStore.instagram = parsed.instagram;
    }
  } catch {
    // Ignore corrupted or mismatched store
  }
}

loadPersistedSocialStore();

function isMetaAppConfigured(): boolean {
  return Boolean(process.env.FACEBOOK_APP_ID?.trim() && process.env.FACEBOOK_APP_SECRET?.trim());
}

// ---------------------------------------------------------------------------
// Express App Setup
// ---------------------------------------------------------------------------
const app = express();
app.set('trust proxy', 1);

// Preserve raw body for Meta Webhook X-Hub-Signature-256 verification
app.use(
  express.json({
    limit: '10mb',
    verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'capitan-mazzeo' });
});

// ---------------------------------------------------------------------------
// Admin Auth Endpoints
// ---------------------------------------------------------------------------
app.get('/api/admin/auth/status', (_req, res) => {
  const envConfigured = isEnvAdminConfigured();
  res.json({
    envConfigured,
    configured: envConfigured || Boolean(claimedAdmin),
    needsSetup: !envConfigured && !claimedAdmin,
    suggestedEmail: process.env.ADMIN_EMAIL?.trim() || claimedAdmin?.email || 'admin@x.com',
  });
});

app.post('/api/admin/auth/claim', (req, res) => {
  if (isEnvAdminConfigured() || claimedAdmin) {
    res.status(409).json({ error: 'Administrador já configurado. Faça login normalmente.' });
    return;
  }
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || typeof email !== 'string' || !email.includes('@') || email.length > 160) {
    res.status(400).json({ error: 'Informe um e-mail administrativo válido.' });
    return;
  }
  if (!password || typeof password !== 'string' || password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'A senha deve ter entre 6 e 128 caracteres.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  claimedAdmin = {
    email: normalizedEmail,
    salt,
    passwordHash,
    claimedAt: new Date().toISOString(),
  };

  const token = signToken({ type: 'admin_session', email: normalizedEmail });
  res.json({ token, email: normalizedEmail, method: 'bearer' });
});

app.post('/api/admin/auth/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();

  // Env credentials always take precedence when configured
  if (isEnvAdminConfigured()) {
    const envEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD!;
    if (safeEqualText(normalizedEmail, envEmail) && safeEqualText(password, envPass)) {
      const token = signToken({ type: 'admin_session', email: normalizedEmail });
      res.json({ token, email: normalizedEmail, method: 'bearer' });
      return;
    }
    res.status(401).json({ error: 'Credenciais inválidas.' });
    return;
  }

  if (!claimedAdmin) {
    res.status(428).json({ error: 'Credencial administrativa ainda não ativada. Complete a ativação inicial.' });
    return;
  }

  const candidateHash = hashPassword(password, claimedAdmin.salt);
  if (safeEqualText(normalizedEmail, claimedAdmin.email) && safeEqualText(candidateHash, claimedAdmin.passwordHash)) {
    const token = signToken({ type: 'admin_session', email: normalizedEmail });
    res.json({ token, email: normalizedEmail, method: 'bearer' });
    return;
  }

  res.status(401).json({ error: 'E-mail ou senha incorretos.' });
});

app.get('/api/admin/auth/me', requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({ authenticated: true, user: req.adminUser });
});

// ---------------------------------------------------------------------------
// Server CMS Fallback Routes (used when Firestore auth is not active)
// ---------------------------------------------------------------------------
app.get('/api/cms/bootstrap', (_req, res) => {
  res.json({
    articles: cmsStore.articles.filter((a) => a.status === 'published'),
    categories: [...cmsStore.categories].sort((a, b) => a.order - b.order),
    authors: cmsStore.authors,
    settings: cmsStore.settings,
  });
});

app.get('/api/cms/admin/all', requireAdmin, (_req, res) => {
  res.json({
    articles: cmsStore.articles,
    categories: [...cmsStore.categories].sort((a, b) => a.order - b.order),
    authors: cmsStore.authors,
    settings: cmsStore.settings,
  });
});

app.post('/api/cms/articles', requireAdmin, (req, res) => {
  const payload = req.body as Article;
  if (!payload || !payload.id || !payload.title || !payload.slug) {
    res.status(400).json({ error: 'Dados do artigo incompletos.' });
    return;
  }
  const idx = cmsStore.articles.findIndex((a) => a.id === payload.id);
  if (idx >= 0) {
    cmsStore.articles[idx] = { ...cmsStore.articles[idx], ...payload };
  } else {
    cmsStore.articles.unshift(payload);
  }
  res.json({ ok: true, article: payload });
});

app.delete('/api/cms/articles/:id', requireAdmin, (req, res) => {
  cmsStore.articles = cmsStore.articles.filter((a) => a.id !== req.params.id);
  res.json({ ok: true });
});

app.post('/api/cms/categories', requireAdmin, (req, res) => {
  const payload = req.body as Category;
  if (!payload || !payload.id || !payload.name || !payload.slug) {
    res.status(400).json({ error: 'Categoria inválida.' });
    return;
  }
  const idx = cmsStore.categories.findIndex((c) => c.id === payload.id);
  if (idx >= 0) cmsStore.categories[idx] = payload;
  else cmsStore.categories.push(payload);
  res.json({ ok: true, category: payload });
});

app.delete('/api/cms/categories/:id', requireAdmin, (req, res) => {
  cmsStore.categories = cmsStore.categories.filter((c) => c.id !== req.params.id);
  res.json({ ok: true });
});

app.post('/api/cms/authors', requireAdmin, (req, res) => {
  const payload = req.body as Author;
  if (!payload || !payload.id || !payload.name) {
    res.status(400).json({ error: 'Autor inválido.' });
    return;
  }
  const idx = cmsStore.authors.findIndex((a) => a.id === payload.id);
  if (idx >= 0) cmsStore.authors[idx] = payload;
  else cmsStore.authors.push(payload);
  res.json({ ok: true, author: payload });
});

app.delete('/api/cms/authors/:id', requireAdmin, (req, res) => {
  cmsStore.authors = cmsStore.authors.filter((a) => a.id !== req.params.id);
  res.json({ ok: true });
});

app.post('/api/cms/settings', requireAdmin, (req, res) => {
  const payload = req.body as SiteSettings;
  if (!payload || !payload.siteName) {
    res.status(400).json({ error: 'Configurações inválidas.' });
    return;
  }
  cmsStore.settings = { ...cmsStore.settings, ...payload };
  res.json({ ok: true, settings: cmsStore.settings });
});

// ---------------------------------------------------------------------------
// Secure Image Upload Endpoint
// ---------------------------------------------------------------------------
const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

app.post('/api/upload', requireAdmin, (req, res) => {
  const { mimeType, base64Data } = req.body as { mimeType?: string; base64Data?: string };
  if (!mimeType || !ALLOWED_IMAGE_MIME[mimeType]) {
    res.status(400).json({ error: 'Formato inválido. Use JPEG, PNG, WebP ou AVIF.' });
    return;
  }
  if (!base64Data || typeof base64Data !== 'string') {
    res.status(400).json({ error: 'Conteúdo da imagem ausente.' });
    return;
  }
  const cleaned = base64Data.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  const buffer = Buffer.from(cleaned, 'base64');
  if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
    res.status(400).json({ error: 'Imagem deve ter entre 1 byte e 6 MB.' });
    return;
  }
  const ext = ALLOWED_IMAGE_MIME[mimeType];
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, fileName);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    res.status(400).json({ error: 'Caminho de arquivo inválido.' });
    return;
  }
  fs.writeFileSync(targetPath, buffer);
  res.json({ url: `/uploads/${fileName}` });
});

// ---------------------------------------------------------------------------
// Meta Graph API (Facebook Page & Instagram Business) Integration
// ---------------------------------------------------------------------------
interface PendingAccountOption {
  accountId: string;
  accountName: string;
  username?: string;
  profilePictureUrl?: string;
  linkedPageId?: string;
  linkedPageName?: string;
  pageAccessToken: string;
  linkedInstagram?: {
    id: string;
    name?: string;
    username?: string;
    profilePictureUrl?: string;
  };
}

const pendingMetaSelections = new Map<
  string,
  {
    platform: 'facebook' | 'instagram';
    expiresAt: number;
    options: PendingAccountOption[];
  }
>();

function cleanupExpiredSelections(): void {
  const now = Date.now();
  for (const [id, entry] of pendingMetaSelections.entries()) {
    if (entry.expiresAt < now) {
      pendingMetaSelections.delete(id);
    }
  }
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

app.get('/api/social/status', requireAdmin, (_req, res) => {
  res.json({
    facebook: socialStore.facebook
      ? {
          platform: 'facebook',
          connected: true,
          accountId: socialStore.facebook.accountId,
          accountName: socialStore.facebook.accountName,
          profilePictureUrl: socialStore.facebook.profilePictureUrl,
          connectedAt: socialStore.facebook.connectedAt,
        }
      : { platform: 'facebook', connected: false },
    instagram: socialStore.instagram
      ? {
          platform: 'instagram',
          connected: true,
          accountId: socialStore.instagram.accountId,
          accountName: socialStore.instagram.accountName,
          username: socialStore.instagram.username,
          profilePictureUrl: socialStore.instagram.profilePictureUrl,
          linkedPageName: socialStore.instagram.linkedPageName,
          connectedAt: socialStore.instagram.connectedAt,
        }
      : { platform: 'instagram', connected: false },
  });
});

app.get('/api/social/oauth/url', requireAdmin, (req, res) => {
  const platform = req.query.platform === 'instagram' ? 'instagram' : 'facebook';
  const appId = (process.env.FACEBOOK_APP_ID || '').trim();
  const appSecret = (process.env.FACEBOOK_APP_SECRET || '').trim();

  if (!isMetaAppConfigured() || !appId || !appSecret) {
    res.status(400).json({
      error:
        'A conexão oficial com a Meta ainda não está disponível no servidor. Solicite ao suporte técnico a habilitação do aplicativo.',
    });
    return;
  }

  const redirectUri = `${getAppUrl(req)}/auth/meta/callback`;
  const state = signToken(
    {
      type: 'meta_oauth_state',
      platform,
      nonce: crypto.randomBytes(12).toString('hex'),
    },
    600
  );

  const scope =
    platform === 'instagram'
      ? 'pages_show_list,pages_read_engagement,instagram_basic,instagram_content_publish,business_management,public_profile'
      : 'pages_show_list,pages_read_engagement,pages_manage_posts,public_profile';

  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope,
    state,
  });

  const url = `https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth?${params.toString()}`;
  res.json({ url });
});

function renderOAuthPopupHtml(payload: Record<string, unknown>, message: string, isError = false): string {
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const safeMsg = escapeHtmlText(message);
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Capitan Mazzeo — Conexão Social</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0B0C0E; color: #F3F2EE; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
    .box { max-width: 420px; border: 1px solid #23262B; padding: 28px; background: #141619; }
    h1 { font-size: 18px; margin: 0 0 8px; font-weight: 600; }
    p { font-size: 14px; color: ${isError ? '#F87171' : '#A0A3A9'}; line-height: 1.5; margin: 0 0 16px; }
    a.btn { display: inline-block; padding: 10px 18px; background: #F3F2EE; color: #0E0E0E; text-decoration: none; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="box">
    <h1>${isError ? 'Não foi possível concluir' : 'Conexão concluída'}</h1>
    <p>${safeMsg}</p>
    <a class="btn" href="/admin" style="display:none" id="fallback-link">Voltar ao painel</a>
  </div>
  <script>
    (function() {
      try {
        if (window.opener) {
          window.opener.postMessage(${safeJson}, '*');
          setTimeout(function() { window.close(); }, ${isError ? 3200 : 650});
        } else {
          var link = document.getElementById('fallback-link');
          if (link) link.style.display = 'inline-block';
        }
      } catch (e) {}
    })();
  </script>
</body>
</html>`;
}

function renderAccountSelectionHtml(
  platform: 'facebook' | 'instagram',
  selectionToken: string,
  options: PendingAccountOption[]
): string {
  const safeToken = JSON.stringify(selectionToken).replace(/</g, '\\u003c');
  const title =
    platform === 'facebook'
      ? 'Selecione a Página do Facebook'
      : 'Selecione a conta do Instagram';
  const subtitle =
    platform === 'facebook'
      ? 'Escolha qual Página oficial será conectada ao portal Capitan Mazzeo:'
      : 'Escolha qual perfil profissional do Instagram será conectado ao portal:';

  const cardsHtml = options
    .map((opt) => {
      const pic = opt.profilePictureUrl ? sanitizeMetaImageUrl(opt.profilePictureUrl) : undefined;
      const primaryName =
        platform === 'instagram'
          ? `@${opt.username || opt.accountName}`
          : opt.accountName;
      const secondaryInfo =
        platform === 'instagram'
          ? opt.linkedPageName
            ? `Página vinculada: ${opt.linkedPageName}`
            : ''
          : opt.linkedInstagram?.username
          ? `Instagram vinculado: @${opt.linkedInstagram.username}`
          : '';
      const initial = escapeHtmlText((opt.accountName || 'C').slice(0, 1).toUpperCase());
      return `
        <button type="button" class="card" data-account-id="${escapeHtmlText(opt.accountId)}">
          <div class="avatar">${
            pic
              ? `<img src="${escapeHtmlText(pic)}" alt="" referrerpolicy="no-referrer" />`
              : `<span>${initial}</span>`
          }</div>
          <div class="meta">
            <div class="name">${escapeHtmlText(primaryName)}</div>
            ${secondaryInfo ? `<div class="sub">${escapeHtmlText(secondaryInfo)}</div>` : ''}
          </div>
          <span class="action">Conectar</span>
        </button>`;
    })
    .join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Capitan Mazzeo — ${escapeHtmlText(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0B0C0E; color: #F3F2EE; margin: 0; padding: 24px; display: flex; justify-content: center; align-items: flex-start; min-height: 100vh; }
    .box { width: 100%; max-width: 460px; border: 1px solid #23262B; background: #141619; padding: 24px; margin-top: 16px; }
    h1 { font-size: 18px; margin: 0 0 6px; font-weight: 600; }
    p.desc { font-size: 13px; color: #A0A3A9; margin: 0 0 18px; line-height: 1.45; }
    .list { display: flex; flex-direction: column; gap: 10px; }
    .card { width: 100%; display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid #2C3038; background: #0B0C0E; color: #F3F2EE; cursor: pointer; text-align: left; transition: border-color 0.15s; }
    .card:hover:not(:disabled) { border-color: #F3F2EE; }
    .card:disabled { opacity: 0.6; cursor: wait; }
    .avatar { width: 42px; height: 42px; border-radius: 999px; overflow: hidden; background: #23262B; display: flex; align-items: center; justify-content: center; font-weight: 600; flex-shrink: 0; }
    .avatar img { width: 100%; height: 100%; object-fit: cover; }
    .meta { flex: 1; min-width: 0; }
    .name { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sub { font-size: 12px; color: #A0A3A9; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .action { padding: 6px 12px; background: #F3F2EE; color: #0E0E0E; font-size: 12px; font-weight: 600; flex-shrink: 0; }
    .err { margin-top: 14px; padding: 10px; border: 1px solid rgba(248,113,113,0.4); background: rgba(248,113,113,0.1); color: #F87171; font-size: 12px; display: none; }
  </style>
</head>
<body>
  <div class="box">
    <h1>${escapeHtmlText(title)}</h1>
    <p class="desc">${escapeHtmlText(subtitle)}</p>
    <div class="list">${cardsHtml}</div>
    <div id="err" class="err"></div>
  </div>
  <script>
    (function() {
      var token = ${safeToken};
      var buttons = document.querySelectorAll('.card');
      var errBox = document.getElementById('err');
      function setDisabled(disabled) {
        buttons.forEach(function(b) { b.disabled = disabled; });
      }
      buttons.forEach(function(btn) {
        btn.addEventListener('click', function() {
          var accountId = btn.getAttribute('data-account-id');
          if (!accountId) return;
          setDisabled(true);
          errBox.style.display = 'none';
          fetch('/auth/meta/select', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ selectionToken: token, accountId: accountId })
          })
          .then(function(r) { return r.json().then(function(d) { return { ok: r.ok, data: d }; }); })
          .then(function(res) {
            if (!res.ok || !res.data || !res.data.payload) {
              throw new Error((res.data && res.data.error) || 'Não foi possível concluir a seleção.');
            }
            if (window.opener) {
              window.opener.postMessage(res.data.payload, '*');
              window.close();
            } else {
              window.location.href = '/admin';
            }
          })
          .catch(function(err) {
            setDisabled(false);
            errBox.textContent = err && err.message ? err.message : 'Erro ao conectar conta.';
            errBox.style.display = 'block';
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}

function finalizeMetaOptionSelection(
  platform: 'facebook' | 'instagram',
  option: PendingAccountOption
): Record<string, unknown> {
  const now = new Date().toISOString();

  if (platform === 'facebook') {
    socialStore.facebook = {
      connected: true,
      accountId: option.accountId,
      accountName: option.accountName,
      profilePictureUrl: option.profilePictureUrl,
      accessToken: option.pageAccessToken,
      connectedAt: now,
    };
    if (option.linkedInstagram && !socialStore.instagram) {
      socialStore.instagram = {
        connected: true,
        accountId: option.linkedInstagram.id,
        accountName: option.linkedInstagram.name || option.accountName,
        username: option.linkedInstagram.username || option.accountName,
        profilePictureUrl: option.linkedInstagram.profilePictureUrl,
        linkedPageName: option.accountName,
        accessToken: option.pageAccessToken,
        connectedAt: now,
      };
    }
    socialStore.feedCache = { fetchedAt: 0, items: [] };
    persistSocialStore();
    return {
      type: 'META_OAUTH_SUCCESS',
      platform: 'facebook',
      accountId: option.accountId,
      accountName: option.accountName,
      profilePictureUrl: option.profilePictureUrl || '',
      connectedAt: now,
    };
  }

  socialStore.instagram = {
    connected: true,
    accountId: option.accountId,
    accountName: option.accountName,
    username: option.username,
    profilePictureUrl: option.profilePictureUrl,
    linkedPageName: option.linkedPageName,
    accessToken: option.pageAccessToken,
    connectedAt: now,
  };
  if (option.linkedPageId && option.linkedPageName && !socialStore.facebook) {
    socialStore.facebook = {
      connected: true,
      accountId: option.linkedPageId,
      accountName: option.linkedPageName,
      accessToken: option.pageAccessToken,
      connectedAt: now,
    };
  }
  socialStore.feedCache = { fetchedAt: 0, items: [] };
  persistSocialStore();
  return {
    type: 'META_OAUTH_SUCCESS',
    platform: 'instagram',
    accountId: option.accountId,
    accountName: option.accountName,
    username: option.username,
    profilePictureUrl: option.profilePictureUrl || '',
    linkedPageName: option.linkedPageName || '',
    connectedAt: now,
  };
}

async function handleMetaOAuthCallback(req: Request, res: Response) {
  const errorReason = typeof req.query.error_reason === 'string' ? req.query.error_reason : '';
  const errorCode = typeof req.query.error === 'string' ? req.query.error : '';
  const errorDesc = typeof req.query.error_description === 'string' ? req.query.error_description : '';

  if (errorReason === 'user_denied' || errorCode === 'access_denied') {
    res
      .status(200)
      .send(
        renderOAuthPopupHtml(
          { type: 'META_OAUTH_CANCELLED' },
          'Autorização cancelada. Nenhuma conta foi conectada.',
          false
        )
      );
    return;
  }

  if (errorDesc || errorCode) {
    res
      .status(400)
      .send(
        renderOAuthPopupHtml(
          { type: 'META_OAUTH_ERROR', error: 'Não foi possível autorizar a conexão.' },
          'Não foi possível autorizar o acesso com a Meta. Tente novamente.',
          true
        )
      );
    return;
  }

  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const stateRaw = typeof req.query.state === 'string' ? req.query.state : '';
  const state = verifySignedToken(stateRaw);

  if (!code || !state || state.type !== 'meta_oauth_state') {
    res
      .status(400)
      .send(
        renderOAuthPopupHtml(
          { type: 'META_OAUTH_ERROR', error: 'Sessão de autorização expirada.' },
          'Sua autorização expirou. Feche esta janela e tente conectar novamente.',
          true
        )
      );
    return;
  }

  const platform = state.platform === 'instagram' ? 'instagram' : 'facebook';
  const appId = (process.env.FACEBOOK_APP_ID || '').trim();
  const appSecret = (process.env.FACEBOOK_APP_SECRET || '').trim();
  const redirectUri = `${getAppUrl(req)}/auth/meta/callback`;

  try {
    // 1. Exchange code for short-lived User Access Token
    const tokenParams = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code,
    });
    const tokenRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token?${tokenParams.toString()}`
    );
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: { message?: string };
    };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error('Não foi possível concluir a autorização com a Meta. Tente novamente.');
    }

    // 2. Exchange for Long-Lived User Access Token (page tokens from this do not expire)
    const longParams = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: tokenData.access_token,
    });
    const longRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token?${longParams.toString()}`
    );
    const longData = (await longRes.json()) as { access_token?: string };
    const userAccessToken = longData.access_token || tokenData.access_token;

    // 3. Fetch Pages + Page Access Token + profile photo + linked Instagram Business Account
    const accountsParams = new URLSearchParams({
      fields: 'id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}',
      limit: '50',
      access_token: userAccessToken,
    });
    const pagesRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/me/accounts?${accountsParams.toString()}`
    );
    const pagesData = (await pagesRes.json()) as {
      data?: Array<{
        id: string;
        name: string;
        access_token: string;
        picture?: { data?: { url?: string } };
        instagram_business_account?: {
          id: string;
          username?: string;
          name?: string;
          profile_picture_url?: string;
        };
      }>;
      error?: { message?: string };
    };

    if (!pagesRes.ok || !pagesData.data || pagesData.data.length === 0) {
      throw new Error(
        'Nenhuma Página do Facebook administrada por esta conta foi encontrada. Verifique se você é administrador da Página.'
      );
    }

    if (platform === 'facebook') {
      const fbOptions: PendingAccountOption[] = pagesData.data.map((p) => ({
        accountId: p.id,
        accountName: p.name,
        profilePictureUrl: sanitizeMetaImageUrl(p.picture?.data?.url),
        pageAccessToken: p.access_token,
        linkedInstagram: p.instagram_business_account?.id
          ? {
              id: p.instagram_business_account.id,
              name: p.instagram_business_account.name,
              username: p.instagram_business_account.username,
              profilePictureUrl: sanitizeMetaImageUrl(
                p.instagram_business_account.profile_picture_url
              ),
            }
          : undefined,
      }));

      if (fbOptions.length === 1) {
        const payload = finalizeMetaOptionSelection('facebook', fbOptions[0]);
        res.send(
          renderOAuthPopupHtml(
            payload,
            `Página "${fbOptions[0].accountName}" conectada com sucesso. Retornando ao painel...`
          )
        );
        return;
      }

      cleanupExpiredSelections();
      const selectionId = crypto.randomBytes(16).toString('hex');
      pendingMetaSelections.set(selectionId, {
        platform: 'facebook',
        expiresAt: Date.now() + 10 * 60 * 1000,
        options: fbOptions,
      });
      const selectionToken = signToken(
        { type: 'meta_page_select', selectionId },
        600
      );
      res.send(renderAccountSelectionHtml('facebook', selectionToken, fbOptions));
      return;
    }

    // Instagram Business / Creator professional accounts linked to Facebook Pages
    const igOptions: PendingAccountOption[] = pagesData.data
      .filter((p) => Boolean(p.instagram_business_account?.id))
      .map((p) => {
        const ig = p.instagram_business_account!;
        return {
          accountId: ig.id,
          accountName: ig.name || p.name,
          username: ig.username || p.name,
          profilePictureUrl: sanitizeMetaImageUrl(ig.profile_picture_url),
          linkedPageId: p.id,
          linkedPageName: p.name,
          pageAccessToken: p.access_token,
        };
      });

    if (igOptions.length === 0) {
      throw new Error(
        'Não encontramos uma conta profissional do Instagram vinculada a uma Página do Facebook. Confirme que seu Instagram é uma Conta Profissional conectada a uma Página.'
      );
    }

    if (igOptions.length === 1) {
      const payload = finalizeMetaOptionSelection('instagram', igOptions[0]);
      res.send(
        renderOAuthPopupHtml(
          payload,
          `Conta "@${igOptions[0].username || igOptions[0].accountName}" conectada com sucesso. Retornando ao painel...`
        )
      );
      return;
    }

    cleanupExpiredSelections();
    const selectionId = crypto.randomBytes(16).toString('hex');
    pendingMetaSelections.set(selectionId, {
      platform: 'instagram',
      expiresAt: Date.now() + 10 * 60 * 1000,
      options: igOptions,
    });
    const selectionToken = signToken(
      { type: 'meta_page_select', selectionId },
      600
    );
    res.send(renderAccountSelectionHtml('instagram', selectionToken, igOptions));
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : 'Não foi possível concluir a conexão com a Meta. Tente novamente.';
    res
      .status(500)
      .send(renderOAuthPopupHtml({ type: 'META_OAUTH_ERROR', error: msg }, msg, true));
  }
}

app.get(['/auth/meta/callback', '/auth/meta/callback/'], handleMetaOAuthCallback);

app.post('/auth/meta/select', (req, res) => {
  const { selectionToken, accountId } = req.body as {
    selectionToken?: unknown;
    accountId?: unknown;
  };
  if (typeof selectionToken !== 'string' || typeof accountId !== 'string' || !accountId.trim()) {
    res.status(400).json({ error: 'Seleção inválida.' });
    return;
  }

  const decoded = verifySignedToken(selectionToken);
  if (!decoded || decoded.type !== 'meta_page_select' || typeof decoded.selectionId !== 'string') {
    res.status(400).json({ error: 'Sua sessão de seleção expirou. Tente conectar novamente.' });
    return;
  }

  const entry = pendingMetaSelections.get(decoded.selectionId);
  if (!entry || entry.expiresAt < Date.now()) {
    pendingMetaSelections.delete(decoded.selectionId);
    res.status(400).json({ error: 'Sua sessão de seleção expirou. Tente conectar novamente.' });
    return;
  }

  const chosen = entry.options.find((o) => o.accountId === accountId.trim());
  if (!chosen) {
    res.status(400).json({ error: 'Conta ou Página selecionada não encontrada.' });
    return;
  }

  // Single-use cleanup before finalizing
  pendingMetaSelections.delete(decoded.selectionId);
  const payload = finalizeMetaOptionSelection(entry.platform, chosen);
  res.json({ ok: true, payload });
});

app.post('/api/social/disconnect', requireAdmin, (req, res) => {
  const { platform } = req.body as { platform?: 'facebook' | 'instagram' };
  if (platform === 'facebook') {
    socialStore.facebook = null;
  } else if (platform === 'instagram') {
    socialStore.instagram = null;
  } else {
    res.status(400).json({ error: 'Plataforma inválida.' });
    return;
  }
  socialStore.feedCache = { fetchedAt: 0, items: [] };
  persistSocialStore();
  res.json({ ok: true });
});

app.post('/api/social/publish', requireAdmin, async (req, res) => {
  const { title, excerpt, articleUrl, coverImage, caption, targets } = req.body as {
    title?: string;
    excerpt?: string;
    articleUrl?: string;
    coverImage?: string;
    caption?: string;
    targets?: Array<'facebook' | 'instagram'>;
  };

  if (!targets || !Array.isArray(targets) || targets.length === 0) {
    res.status(400).json({ error: 'Selecione ao menos uma rede para publicar.' });
    return;
  }

  const appUrl = getAppUrl(req);
  const fullLink = articleUrl?.startsWith('http')
    ? articleUrl
    : `${appUrl}${articleUrl || '/'}`;
  const fullImageUrl = coverImage
    ? coverImage.startsWith('http')
      ? coverImage
      : `${appUrl}${coverImage}`
    : '';

  const composedMessage =
    caption?.trim() || `${title || ''}\n\n${excerpt || ''}\n\nLeia na íntegra: ${fullLink}`;

  const results: {
    facebook?: { ok: boolean; postId?: string; error?: string };
    instagram?: { ok: boolean; mediaId?: string; error?: string };
  } = {};

  if (targets.includes('facebook')) {
    if (!socialStore.facebook?.connected) {
      results.facebook = { ok: false, error: 'Facebook Page não conectada.' };
    } else {
      try {
        const fbRes = await fetch(
          `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(socialStore.facebook.accountId)}/feed`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: composedMessage,
              link: fullLink,
              access_token: socialStore.facebook.accessToken,
            }),
          }
        );
        const fbData = (await fbRes.json()) as { id?: string; error?: { message?: string } };
        if (!fbRes.ok || !fbData.id) {
          throw new Error(fbData.error?.message || 'Erro ao publicar na Página do Facebook.');
        }
        results.facebook = { ok: true, postId: fbData.id };
      } catch (err) {
        results.facebook = {
          ok: false,
          error: err instanceof Error ? err.message : 'Erro na publicação no Facebook.',
        };
      }
    }
  }

  if (targets.includes('instagram')) {
    if (!socialStore.instagram?.connected) {
      results.instagram = { ok: false, error: 'Instagram Business não conectado.' };
    } else if (!fullImageUrl) {
      results.instagram = {
        ok: false,
        error: 'O Instagram exige uma imagem de capa válida para publicar.',
      };
    } else {
      try {
        // Step 1: Create media container
        const createRes = await fetch(
          `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(socialStore.instagram.accountId)}/media`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              image_url: fullImageUrl,
              caption: composedMessage,
              access_token: socialStore.instagram.accessToken,
            }),
          }
        );
        const createData = (await createRes.json()) as { id?: string; error?: { message?: string } };
        if (!createRes.ok || !createData.id) {
          throw new Error(
            createData.error?.message || 'Falha ao criar container de mídia no Instagram.'
          );
        }

        // Step 2: Publish container
        const pubRes = await fetch(
          `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(socialStore.instagram.accountId)}/media_publish`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              creation_id: createData.id,
              access_token: socialStore.instagram.accessToken,
            }),
          }
        );
        const pubData = (await pubRes.json()) as { id?: string; error?: { message?: string } };
        if (!pubRes.ok || !pubData.id) {
          throw new Error(pubData.error?.message || 'Falha ao finalizar publicação no Instagram.');
        }
        results.instagram = { ok: true, mediaId: pubData.id };
      } catch (err) {
        results.instagram = {
          ok: false,
          error: err instanceof Error ? err.message : 'Erro na publicação no Instagram.',
        };
      }
    }
  }

  socialStore.feedCache.fetchedAt = 0;
  res.json({ results });
});

app.get('/api/social/feed', async (_req, res) => {
  const facebookConnected = Boolean(socialStore.facebook?.connected);
  const instagramConnected = Boolean(socialStore.instagram?.connected);

  if (!facebookConnected && !instagramConnected) {
    res.json({
      connected: false,
      facebookConnected: false,
      instagramConnected: false,
      items: [],
    });
    return;
  }

  // Return 60s cached feed if fresh
  if (Date.now() - socialStore.feedCache.fetchedAt < 60_000 && socialStore.feedCache.items.length > 0) {
    res.json({
      connected: true,
      facebookConnected,
      instagramConnected,
      items: socialStore.feedCache.items,
    });
    return;
  }

  const items: SocialFeedItem[] = [];

  if (socialStore.facebook?.connected) {
    try {
      const params = new URLSearchParams({
        fields: 'id,message,created_time,full_picture,permalink_url',
        limit: '4',
        access_token: socialStore.facebook.accessToken,
      });
      const fbRes = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(socialStore.facebook.accountId)}/posts?${params.toString()}`
      );
      if (fbRes.ok) {
        const fbData = (await fbRes.json()) as {
          data?: Array<{
            id: string;
            message?: string;
            created_time: string;
            full_picture?: string;
            permalink_url?: string;
          }>;
        };
        for (const p of fbData.data || []) {
          items.push({
            id: `fb-${p.id}`,
            platform: 'facebook',
            accountName: socialStore.facebook.accountName,
            caption: p.message || 'Publicação oficial na Página Capitan Mazzeo.',
            imageUrl: p.full_picture,
            permalink: p.permalink_url || 'https://facebook.com',
            createdAt: p.created_time,
          });
        }
      }
    } catch {
      // Non-fatal: partial feed still renders
    }
  }

  if (socialStore.instagram?.connected) {
    try {
      const params = new URLSearchParams({
        fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp',
        limit: '4',
        access_token: socialStore.instagram.accessToken,
      });
      const igRes = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(socialStore.instagram.accountId)}/media?${params.toString()}`
      );
      if (igRes.ok) {
        const igData = (await igRes.json()) as {
          data?: Array<{
            id: string;
            caption?: string;
            media_type?: string;
            media_url?: string;
            thumbnail_url?: string;
            permalink?: string;
            timestamp: string;
          }>;
        };
        for (const m of igData.data || []) {
          items.push({
            id: `ig-${m.id}`,
            platform: 'instagram',
            accountName: socialStore.instagram.username
              ? `@${socialStore.instagram.username}`
              : socialStore.instagram.accountName,
            caption: m.caption || 'Registro editorial no Instagram Capitan Mazzeo.',
            imageUrl: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
            permalink: m.permalink || 'https://instagram.com',
            createdAt: m.timestamp,
          });
        }
      }
    } catch {
      // Non-fatal
    }
  }

  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const topItems = items.slice(0, 6);
  socialStore.feedCache = { fetchedAt: Date.now(), items: topItems };

  res.json({
    connected: true,
    facebookConnected,
    instagramConnected,
    items: topItems,
  });
});

// Public non-secret social connection metadata for floating buttons & assistant
app.get('/api/social/public', (_req, res) => {
  res.json({
    facebook: socialStore.facebook?.connected
      ? {
          connected: true,
          accountName: socialStore.facebook.accountName,
          url: `https://facebook.com/${encodeURIComponent(socialStore.facebook.accountId)}`,
        }
      : { connected: false },
    instagram: socialStore.instagram?.connected
      ? {
          connected: true,
          accountName: socialStore.instagram.accountName,
          username: socialStore.instagram.username,
          url: socialStore.instagram.username
            ? `https://instagram.com/${encodeURIComponent(socialStore.instagram.username)}`
            : 'https://instagram.com',
        }
      : { connected: false },
  });
});

// ---------------------------------------------------------------------------
// Virtual Assistant Endpoint (Server-Side Gemini API)
// ---------------------------------------------------------------------------
const geminiApiKey = (process.env.GEMINI_API_KEY || '').trim();
const aiClient =
  geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: geminiApiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

app.post('/api/assistant', async (req, res) => {
  if (!aiClient) {
    res.status(503).json({
      error:
        'A chave da API Gemini não está configurada no servidor. Configure GEMINI_API_KEY nas configurações de Secrets.',
    });
    return;
  }

  const body = req.body as {
    message?: unknown;
    history?: unknown;
    siteContext?: unknown;
    language?: unknown;
  };

  if (!body || typeof body.message !== 'string') {
    res.status(400).json({ error: 'Mensagem inválida.' });
    return;
  }

  const userMessage = body.message.trim().slice(0, 1000);
  if (!userMessage) {
    res.status(400).json({ error: 'Escreva uma pergunta para o assistente.' });
    return;
  }

  // Sanitize optional conversation history
  const safeHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  if (Array.isArray(body.history)) {
    for (const turn of body.history.slice(-8)) {
      if (
        turn &&
        typeof turn === 'object' &&
        (turn.role === 'user' || turn.role === 'assistant') &&
        typeof turn.text === 'string' &&
        turn.text.trim()
      ) {
        safeHistory.push({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.text.trim().slice(0, 1000) }],
        });
      }
    }
  }

  // Build grounded portal context from client snapshot + server CMS/social state
  const rawCtx =
    body.siteContext && typeof body.siteContext === 'object'
      ? (body.siteContext as Record<string, unknown>)
      : {};

  const contextArticles = Array.isArray(rawCtx.articles)
    ? rawCtx.articles
        .slice(0, 12)
        .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
        .map((a) => ({
          title: typeof a.title === 'string' ? a.title.slice(0, 220) : '',
          slug: typeof a.slug === 'string' ? a.slug.slice(0, 220) : '',
          categoryName: typeof a.categoryName === 'string' ? a.categoryName.slice(0, 80) : '',
          excerpt: typeof a.excerpt === 'string' ? a.excerpt.slice(0, 300) : '',
          authorName: typeof a.authorName === 'string' ? a.authorName.slice(0, 120) : '',
        }))
        .filter((a) => a.title)
    : cmsStore.articles
        .filter((a) => a.status === 'published')
        .slice(0, 12)
        .map((a) => ({
          title: a.title,
          slug: a.slug,
          categoryName: a.categoryName,
          excerpt: a.excerpt,
          authorName: a.authorName,
        }));

  const contextCategories = Array.isArray(rawCtx.categories)
    ? rawCtx.categories
        .slice(0, 15)
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c) => (typeof c.name === 'string' ? c.name.slice(0, 80) : ''))
        .filter(Boolean)
    : cmsStore.categories.map((c) => c.name);

  const rawSettings =
    rawCtx.settings && typeof rawCtx.settings === 'object'
      ? (rawCtx.settings as Record<string, unknown>)
      : {};

  const siteName =
    typeof rawSettings.siteName === 'string' && rawSettings.siteName.trim()
      ? rawSettings.siteName.trim().slice(0, 100)
      : cmsStore.settings.siteName;
  const tagline =
    typeof rawSettings.tagline === 'string' && rawSettings.tagline.trim()
      ? rawSettings.tagline.trim().slice(0, 200)
      : cmsStore.settings.tagline;
  const contactEmail =
    typeof rawSettings.contactEmail === 'string' && rawSettings.contactEmail.trim()
      ? rawSettings.contactEmail.trim().slice(0, 160)
      : cmsStore.settings.contactEmail;

  const sanitizeHttpUrl = (val: unknown): string | null => {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim().slice(0, 300);
    if (!trimmed) return null;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
    } catch {
      return null;
    }
  };

  const instagramLink = socialStore.instagram?.username
    ? `https://instagram.com/${socialStore.instagram.username}`
    : sanitizeHttpUrl(rawSettings.instagramUrl) ||
      cmsStore.settings.instagramUrl ||
      'https://instagram.com';

  const facebookLink =
    sanitizeHttpUrl(rawSettings.facebookUrl) ||
    cmsStore.settings.facebookUrl ||
    'https://facebook.com';

  const whatsappLink =
    sanitizeHttpUrl(rawSettings.whatsappUrl) ||
    cmsStore.settings.whatsappUrl ||
    'https://wa.me/?text=Acompanhe%20as%20not%C3%ADcias%20do%20portal%20Capitan%20Mazzeo';

  const articlesSummary = contextArticles
    .map(
      (a, idx) =>
        `${idx + 1}. [${a.categoryName}] "${a.title}" (Autor: ${a.authorName || 'Redação'}) — Resumo: ${a.excerpt}`
    )
    .join('\n');

  const targetLang =
    body.language === 'it' || body.language === 'en' || body.language === 'fr'
      ? body.language
      : 'pt-BR';

  const langLabelMap: Record<string, string> = {
    'pt-BR': 'português brasileiro',
    it: 'italiano',
    en: 'inglês',
    fr: 'francês',
  };

  const systemInstruction = [
    `Você é o Observador, o assistente virtual oficial do portal de notícias ${siteName}.`,
    `Linha editorial: ${tagline}`,
    `E-mail da redação: ${contactEmail}`,
    `Editorias disponíveis no portal: ${contextCategories.join(', ')}.`,
    `Redes sociais oficiais do portal:`,
    `- Instagram: ${instagramLink}${socialStore.instagram?.username ? ` (@${socialStore.instagram.username})` : ''}`,
    `- WhatsApp: ${whatsappLink}`,
    `- Facebook: ${facebookLink}${socialStore.facebook?.accountName ? ` (${socialStore.facebook.accountName})` : ''}`,
    `Recursos do site que você pode explicar aos leitores:`,
    `- Navegação por editorias no menu superior e busca global (ícone de lupa no topo).`,
    `- Seletor completo de idiomas no site: Português (Brasil), Italiano, Inglês e Francês.`,
    `- Modo claro e modo escuro no cabeçalho.`,
    `- Área de comentários abaixo de cada matéria (basta informar o nome completo e escrever; leitores também podem curtir, não curtir e responder comentários).`,
    `- Newsletter na barra lateral para receber destaques da redação.`,
    `- Botões oficiais do Instagram e WhatsApp no canto inferior esquerdo da tela.`,
    `Reportagens publicadas atualmente no portal:\n${articlesSummary || 'Consulte a capa do portal.'}`,
    `Instruções de resposta:`,
    `- Responda OBRIGATORIAMENTE no idioma: ${langLabelMap[targetLang]} (código ${targetLang}), de forma natural, elegante, objetiva e cordial, condizente com um jornal de alto padrão.`,
    `- Responda apenas com base nas informações do portal fornecidas acima. Se uma notícia não estiver na lista, diga educadamente que não localizou essa matéria específica no momento e sugira usar a busca do portal.`,
    `- Quando perguntarem sobre redes sociais, contato ou onde acompanhar o portal, apresente claramente Instagram, WhatsApp e Facebook.`,
    `- Seja conciso (geralmente 2 a 5 frases bem organizadas), sem usar marcações HTML.`,
  ].join('\n\n');

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        ...safeHistory,
        {
          role: 'user',
          parts: [{ text: userMessage }],
        },
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const reply = (response.text || '').trim();
    if (!reply) {
      res.status(502).json({
        error: 'O assistente não retornou texto no momento. Tente reformular sua pergunta.',
      });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Falha ao consultar o assistente virtual.';
    res.status(502).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Dynamic Editorial Article Translation Endpoint (Server-Side Gemini API)
// ---------------------------------------------------------------------------
const dynamicTranslationCache = new Map<
  string,
  { title: string; subtitle: string; excerpt: string; content: string; coverCaption?: string }
>();

app.post('/api/translate', async (req, res) => {
  if (!aiClient) {
    res.status(503).json({ error: 'Serviço de tradução indisponível sem GEMINI_API_KEY.' });
    return;
  }

  const body = req.body as {
    articleId?: unknown;
    targetLang?: unknown;
    title?: unknown;
    subtitle?: unknown;
    excerpt?: unknown;
    content?: unknown;
    coverCaption?: unknown;
  };

  if (
    !body ||
    typeof body.articleId !== 'string' ||
    (body.targetLang !== 'it' && body.targetLang !== 'en' && body.targetLang !== 'fr') ||
    typeof body.title !== 'string' ||
    typeof body.content !== 'string'
  ) {
    res.status(400).json({ error: 'Parâmetros de tradução inválidos.' });
    return;
  }

  const targetLang = body.targetLang;
  const cleanTitle = body.title.trim().slice(0, 300);
  const cleanSubtitle = typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 500) : '';
  const cleanExcerpt = typeof body.excerpt === 'string' ? body.excerpt.trim().slice(0, 600) : '';
  const cleanContent = body.content.trim().slice(0, 40000);
  const cleanCaption =
    typeof body.coverCaption === 'string' ? body.coverCaption.trim().slice(0, 400) : '';

  const contentHash = crypto
    .createHash('sha1')
    .update(`${cleanTitle}|${cleanSubtitle}|${cleanContent}`)
    .digest('hex')
    .slice(0, 12);
  const cacheKey = `${body.articleId}:${targetLang}:${contentHash}`;

  const cached = dynamicTranslationCache.get(cacheKey);
  if (cached) {
    res.json(cached);
    return;
  }

  const langNames: Record<'it' | 'en' | 'fr', string> = {
    it: 'Italian (Italiano)',
    en: 'English',
    fr: 'French (Français)',
  };

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: JSON.stringify({
        title: cleanTitle,
        subtitle: cleanSubtitle,
        excerpt: cleanExcerpt,
        content: cleanContent,
        coverCaption: cleanCaption,
      }),
      config: {
        systemInstruction: `You are a senior international newsroom translator for Capitan Mazzeo. Translate all provided journalistic fields accurately and idiomatically into ${langNames[targetLang]}. Preserve HTML tags (<p>, <h2>, <h3>, <blockquote>, <strong>, <em>, <ul>, <li>, <a href="...">) inside the "content" field without adding new tags or scripts. Keep proper names intact.`,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            excerpt: { type: Type.STRING },
            content: { type: Type.STRING },
            coverCaption: { type: Type.STRING },
          },
          required: ['title', 'subtitle', 'excerpt', 'content', 'coverCaption'],
        },
      },
    });

    const rawJson = (response.text || '{}').trim();
    const parsed = JSON.parse(rawJson) as {
      title?: string;
      subtitle?: string;
      excerpt?: string;
      content?: string;
      coverCaption?: string;
    };

    const result = {
      title: (parsed.title || cleanTitle).trim(),
      subtitle: (parsed.subtitle || cleanSubtitle).trim(),
      excerpt: (parsed.excerpt || cleanExcerpt).trim(),
      content: (parsed.content || cleanContent).trim(),
      coverCaption: (parsed.coverCaption ?? cleanCaption).trim(),
    };

    dynamicTranslationCache.set(cacheKey, result);
    res.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Falha na tradução do artigo.';
    res.status(502).json({ error: msg });
  }
});

// ---------------------------------------------------------------------------
// Meta Webhooks Foundation (Future-ready verification & signature check)
// ---------------------------------------------------------------------------
app.get('/api/webhooks/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = typeof req.query['hub.verify_token'] === 'string' ? req.query['hub.verify_token'] : '';
  const challenge = req.query['hub.challenge'];
  const expectedToken = (process.env.FACEBOOK_WEBHOOK_VERIFY_TOKEN || '').trim();

  if (mode === 'subscribe' && expectedToken && safeEqualText(token, expectedToken)) {
    res.status(200).send(challenge);
    return;
  }
  res.sendStatus(403);
});

app.post('/api/webhooks/meta', (req: Request & { rawBody?: Buffer }, res) => {
  const signature = req.headers['x-hub-signature-256'];
  const appSecret = (process.env.FACEBOOK_APP_SECRET || '').trim();
  if (!appSecret || typeof signature !== 'string' || !req.rawBody) {
    res.sendStatus(403);
    return;
  }
  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(req.rawBody).digest('hex');
  if (!safeEqualText(signature, expected)) {
    res.sendStatus(403);
    return;
  }
  res.status(200).send('EVENT_RECEIVED');
});

// ---------------------------------------------------------------------------
// Vite Dev Middleware / Production Static Serving
// ---------------------------------------------------------------------------
async function startServer() {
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
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Capitan Mazzeo server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

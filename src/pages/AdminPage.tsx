import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Layers,
  LogOut,
  Plus,
  Send,
  Settings,
  Share2,
  Trash2,
  Upload,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { usePortal } from '../context/PortalContext.tsx';
import { db } from '../lib/firebase.ts';
import { EditorialProse } from '../components/EditorialProse.tsx';
import { ArticleImage } from '../components/ArticleImage.tsx';
import { estimateReadingTime, formatEditorialDate, sanitizeImageUrl, slugify } from '../utils/formatters.ts';
import type { Article, ArticleStatus, Author, Category, SiteSettings, SocialStatusResponse } from '../types/portal.ts';

type AdminTab = 'dashboard' | 'articles' | 'categories' | 'authors' | 'social' | 'settings';

const EDITORIAL_GALLERY = [
  { label: 'Brasília (Congresso)', url: '/src/assets/images/hero_brasilia_summit_1796139995618.jpg' },
  { label: 'Faria Lima (Economia)', url: '/src/assets/images/economy_financial_district_1796139995510.jpg' },
  { label: 'Genebra (Diplomacia)', url: '/src/assets/images/world_diplomacy_hall_1796139996378.jpg' },
  { label: 'Computação Quântica', url: '/src/assets/images/tech_quantum_lab_1796139996331.jpg' },
  { label: 'Pavilhão Cultural', url: '/src/assets/images/culture_bienal_gallery_1796139996161.jpg' },
  { label: 'Estádio Noturno', url: '/src/assets/images/sports_stadium_night_1796139995837.jpg' },
];

export const AdminPage: React.FC = () => {
  const {
    rawArticles: articles,
    rawCategories: categories,
    rawAuthors: authors,
    rawSettings: settings,
    language,
    t,
    firebaseUser,
    firestoreSeeded,
    isAdminAuthenticated,
    serverAdminEmail,
    setServerSession,
    getAuthHeaderToken,
    signInWithGoogleAdmin,
    signInFirebaseEmail,
    logoutAdmin,
    saveArticle,
    deleteArticle,
    saveCategory,
    deleteCategory,
    saveAuthor,
    deleteAuthor,
    saveSettings,
    seedFirestoreFromInitialData,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auth Gate state
  const [authStatus, setAuthStatus] = useState<{
    needsSetup: boolean;
    envConfigured: boolean;
    suggestedEmail: string;
  } | null>(null);
  const [loginEmail, setLoginEmail] = useState('admin@x.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Article Editor State
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [articleFilter, setArticleFilter] = useState<'all' | ArticleStatus>('all');
  const [articleSearch, setArticleSearch] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);

  // Category & Author Editor State
  const [catForm, setCatForm] = useState<Category>({
    id: '',
    name: '',
    slug: '',
    description: '',
    order: 9,
  });
  const [authorForm, setAuthorForm] = useState<Author>({
    id: '',
    name: '',
    role: '',
    bio: '',
    initials: '',
    beat: '',
  });
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  // Social Connections & Publish Modal State
  const [socialStatus, setSocialStatus] = useState<SocialStatusResponse | null>(null);
  const [socialLoading, setSocialLoading] = useState(false);
  const [publishTargetArticle, setPublishTargetArticle] = useState<Article | null>(null);
  const [publishTargets, setPublishTargets] = useState<{ facebook: boolean; instagram: boolean }>({
    facebook: true,
    instagram: false,
  });
  const [publishCaption, setPublishCaption] = useState('');
  const [publishingSocial, setPublishingSocial] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  }, []);

  // Load admin auth status when unauthenticated
  useEffect(() => {
    if (isAdminAuthenticated) return;
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then((data) => {
        setAuthStatus(data);
        if (data?.suggestedEmail) setLoginEmail(data.suggestedEmail);
      })
      .catch(() => {
        setAuthStatus({ needsSetup: false, envConfigured: false, suggestedEmail: 'admin@x.com' });
      });
  }, [isAdminAuthenticated]);

  const loadSocialStatus = useCallback(async () => {
    const token = await getAuthHeaderToken();
    if (!token) return;
    setSocialLoading(true);
    try {
      const res = await fetch('/api/social/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as SocialStatusResponse;
        setSocialStatus(data);
      }
    } catch {
      // Ignore
    } finally {
      setSocialLoading(false);
    }
  }, [getAuthHeaderToken]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      loadSocialStatus();
    }
  }, [isAdminAuthenticated, loadSocialStatus]);

  // Listen for Meta OAuth popup postMessage
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'META_OAUTH_SUCCESS') {
        const { platform, accountId, accountName, username, connectedAt } = event.data as {
          platform: 'facebook' | 'instagram';
          accountId?: string;
          accountName?: string;
          username?: string;
          connectedAt?: string;
        };
        showToast(
          'success',
          `${platform === 'facebook' ? 'Facebook' : 'Instagram'} (${
            username ? `@${username}` : accountName || 'Conta'
          }) conectado com sucesso.`
        );
        await loadSocialStatus();

        // Sync non-secret metadata to Firestore if Firebase Admin is active
        if (firebaseUser?.emailVerified) {
          try {
            await setDoc(doc(db, 'social_connections', platform), {
              platform,
              connected: true,
              accountId: accountId || '',
              accountName: accountName || '',
              username: username || '',
              connectedAt: connectedAt || new Date().toISOString(),
              updatedAt: serverTimestamp(),
            });
          } catch {
            // Non-fatal metadata sync
          }
        }
      } else if (event.data?.type === 'META_OAUTH_CANCELLED') {
        showToast('error', 'Autorização cancelada. Nenhuma conta foi conectada.');
      } else if (event.data?.type === 'META_OAUTH_ERROR') {
        showToast('error', event.data?.error || 'Não foi possível conectar a conta.');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [firebaseUser, loadSocialStatus, showToast]);

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authStatus?.needsSetup) {
        if (loginPassword !== confirmPassword) {
          setAuthError('As senhas digitadas não conferem.');
          setAuthBusy(false);
          return;
        }
        const res = await fetch('/api/admin/auth/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        });
        const data = (await res.json()) as { token?: string; email?: string; error?: string };
        if (!res.ok || !data.token) {
          throw new Error(data.error || 'Erro ao ativar administrador.');
        }
        setServerSession(data.token, data.email || loginEmail);
        // Also attempt Firebase Email/Password silently if enabled in Console
        signInFirebaseEmail(loginEmail, loginPassword).catch(() => {});
        showToast('success', 'Acesso administrativo ativado com segurança.');
      } else {
        const res = await fetch('/api/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        });
        const data = (await res.json()) as { token?: string; email?: string; error?: string };
        if (!res.ok || !data.token) {
          throw new Error(data.error || 'E-mail ou senha incorretos.');
        }
        setServerSession(data.token, data.email || loginEmail);
        signInFirebaseEmail(loginEmail, loginPassword).catch(() => {});
        showToast('success', 'Sessão administrativa iniciada.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Não foi possível autenticar.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogleAdmin();
      showToast('success', 'Conectado ao Firebase Firestore com Google.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro no login com Google.');
    } finally {
      setAuthBusy(false);
    }
  };

  const openNewArticleEditor = () => {
    const defaultCat = categories[0] || { id: 'cat-politica', name: 'Política', slug: 'politica' };
    const defaultAuthor = authors[0] || { id: 'aut-eduardo', name: 'Eduardo Mazzeo', role: 'Diretor Editorial' };
    setEditingArticle({
      id: `art-${Date.now()}`,
      title: '',
      slug: '',
      subtitle: '',
      excerpt: '',
      content: '<p>Escreva o texto principal da reportagem aqui...</p>',
      coverImage: EDITORIAL_GALLERY[0].url,
      coverCaption: '',
      categoryId: defaultCat.id,
      categoryName: defaultCat.name,
      categorySlug: defaultCat.slug,
      authorId: defaultAuthor.id,
      authorName: defaultAuthor.name,
      authorRole: defaultAuthor.role,
      status: 'draft',
      featured: false,
      isBreaking: false,
      readingTime: 2,
      views: 0,
      publishedAt: new Date().toISOString(),
    });
    setActiveTab('articles');
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingArticle) return;
    setUploadingImage(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão expirada.');

      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Falha ao ler arquivo.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'Erro no upload.');
      setEditingArticle({ ...editingArticle, coverImage: data.url });
      showToast('success', 'Imagem enviada com sucesso.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Falha no upload.');
    } finally {
      setUploadingImage(false);
    }
  };

  const insertFormatSnippet = (before: string, after = '') => {
    if (!editingArticle) return;
    setEditingArticle({
      ...editingArticle,
      content: `${editingArticle.content}\n${before}Texto aqui${after}`,
    });
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    if (!editingArticle.title.trim() || editingArticle.title.trim().length < 4) {
      showToast('error', 'Informe um título com pelo menos 4 caracteres.');
      return;
    }
    setSavingArticle(true);
    try {
      const cat = categories.find((c) => c.id === editingArticle.categoryId);
      const aut = authors.find((a) => a.id === editingArticle.authorId);
      const payload: Article = {
        ...editingArticle,
        slug: slugify(editingArticle.slug || editingArticle.title),
        categoryName: cat?.name || editingArticle.categoryName,
        categorySlug: cat?.slug || editingArticle.categorySlug,
        authorName: aut?.name || editingArticle.authorName,
        authorRole: aut?.role || editingArticle.authorRole,
        readingTime: estimateReadingTime(editingArticle.content),
        excerpt:
          editingArticle.excerpt.trim() ||
          editingArticle.subtitle.trim().slice(0, 200) ||
          editingArticle.title,
      };
      await saveArticle(payload);
      setEditingArticle(null);
      showToast('success', 'Reportagem salva com sucesso.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Erro ao salvar reportagem.');
    } finally {
      setSavingArticle(false);
    }
  };

  const handleConnectMeta = async (platform: 'facebook' | 'instagram') => {
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      const res = await fetch(`/api/social/oauth/url?platform=${platform}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Não foi possível iniciar o OAuth da Meta.');
      }
      const popup = window.open(data.url, 'meta_oauth_popup', 'width=640,height=740');
      if (!popup) {
        showToast('error', 'O navegador bloqueou o popup. Permita popups para conectar sua conta Meta.');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Erro ao conectar Meta.');
    }
  };

  const handleDisconnectMeta = async (platform: 'facebook' | 'instagram') => {
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      const res = await fetch('/api/social/disconnect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ platform }),
      });
      if (!res.ok) throw new Error('Erro ao desconectar conta.');
      if (firebaseUser?.emailVerified) {
        await setDoc(doc(db, 'social_connections', platform), {
          platform,
          connected: false,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
      await loadSocialStatus();
      showToast('success', 'Conta desconectada.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Erro ao desconectar.');
    }
  };

  const openPublishModal = (article: Article) => {
    setPublishTargetArticle(article);
    setPublishTargets({
      facebook: Boolean(socialStatus?.facebook.connected),
      instagram: Boolean(socialStatus?.instagram.connected),
    });
    setPublishCaption(
      `${article.title}\n\n${article.excerpt}\n\nLeia a reportagem completa no Capitan Mazzeo.`
    );
  };

  const handlePublishSocial = async () => {
    if (!publishTargetArticle) return;
    const targets: Array<'facebook' | 'instagram'> = [];
    if (publishTargets.facebook) targets.push('facebook');
    if (publishTargets.instagram) targets.push('instagram');
    if (targets.length === 0) {
      showToast('error', 'Selecione Facebook e/ou Instagram.');
      return;
    }
    setPublishingSocial(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão expirada.');
      const res = await fetch('/api/social/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          articleId: publishTargetArticle.id,
          title: publishTargetArticle.title,
          excerpt: publishTargetArticle.excerpt,
          articleUrl: `/artigo/${publishTargetArticle.slug}`,
          coverImage: publishTargetArticle.coverImage,
          caption: publishCaption,
          targets,
        }),
      });
      const data = (await res.json()) as {
        results?: {
          facebook?: { ok: boolean; postId?: string; error?: string };
          instagram?: { ok: boolean; mediaId?: string; error?: string };
        };
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Erro ao publicar nas redes.');

      const errors: string[] = [];
      if (data.results?.facebook && !data.results.facebook.ok) {
        errors.push(`Facebook: ${data.results.facebook.error}`);
      }
      if (data.results?.instagram && !data.results.instagram.ok) {
        errors.push(`Instagram: ${data.results.instagram.error}`);
      }
      if (errors.length > 0) {
        showToast('error', errors.join(' | '));
      } else {
        await saveArticle({
          ...publishTargetArticle,
          facebookPostId: data.results?.facebook?.postId || publishTargetArticle.facebookPostId,
          instagramMediaId: data.results?.instagram?.mediaId || publishTargetArticle.instagramMediaId,
          socialSyncedAt: new Date().toISOString(),
        });
        showToast('success', 'Notícia publicada nas redes sociais selecionadas.');
        setPublishTargetArticle(null);
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Falha na publicação social.');
    } finally {
      setPublishingSocial(false);
    }
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      if (articleFilter !== 'all' && a.status !== articleFilter) return false;
      const q = articleSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.categoryName.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q)
      );
    });
  }, [articles, articleFilter, articleSearch]);

  // -------------------------------------------------------------------------
  // Unauthenticated Admin Login / First-Run Setup Gate
  // -------------------------------------------------------------------------
  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-16 flex justify-center">
        <div className="w-full max-w-md border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-8">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8C1D24] dark:text-[#E05D64] mb-2">
            Capitan Mazzeo · {t.admin.consoleEyebrow}
          </p>
          <h1 className="font-serif text-2xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-2">
            {authStatus?.needsSetup
              ? t.admin.activateTitle
              : t.admin.panelTitle}
          </h1>
          <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] leading-relaxed mb-6">
            {authStatus?.needsSetup
              ? t.admin.activateDesc
              : t.admin.loginDesc}
          </p>

          {authError && (
            <div className="mb-5 p-3 border border-[#8C1D24]/40 bg-[#8C1D24]/10 text-xs text-[#8C1D24] dark:text-[#F87171] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleClaimOrLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-1.5"
              >
                {t.admin.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@x.com"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-1.5"
              >
                {t.admin.passwordLabel}
              </label>
              <input
                id="admin-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
              />
            </div>

            {authStatus?.needsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-1.5"
                >
                  {t.admin.confirmPasswordLabel}
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 px-4 text-xs font-semibold tracking-wide bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {authBusy
                ? t.admin.validating
                : authStatus?.needsSetup
                ? t.admin.activateSubmit
                : t.admin.loginSubmit}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E2DFD7] dark:bg-[#23262B]" />
            <span className="text-[11px] uppercase tracking-wider text-[#52524E] dark:text-[#A0A3A9]">
              {t.admin.orDivider}
            </span>
            <div className="h-px flex-1 bg-[#E2DFD7] dark:bg-[#23262B]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authBusy}
            className="w-full py-2.5 px-4 text-xs font-semibold border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors cursor-pointer"
          >
            {t.admin.googleSignIn}
          </button>

          <div className="mt-6 pt-4 border-t border-[#E2DFD7] dark:border-[#23262B] text-center">
            <Link
              to="/"
              className="text-xs text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]"
            >
              {t.admin.backToFront}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = articles.filter((a) => a.status === 'published').length;
  const draftCount = articles.filter((a) => a.status === 'draft').length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-8 pb-20 sm:pb-12">
      {/* Admin Top Bar */}
      <div className="pb-6 mb-8 border-b border-[#0E0E0E] dark:border-[#2C3038] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8C1D24] dark:text-[#E05D64] mb-1">
            {t.admin.consoleEyebrow} · {firebaseUser?.email || serverAdminEmail || 'Admin'}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
            {t.admin.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!firebaseUser && (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="px-4 py-2 text-xs font-semibold border border-[#8C1D24] dark:border-[#E05D64] text-[#8C1D24] dark:text-[#E05D64] hover:bg-[#8C1D24] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.admin.connectGoogleFirestore}
            </button>
          )}
          {firebaseUser && !firestoreSeeded && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await seedFirestoreFromInitialData();
                  showToast('success', t.admin.dbSynced);
                } catch (err) {
                  showToast('error', err instanceof Error ? err.message : 'Error');
                }
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#8C1D24] text-white hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              {t.admin.syncFirestore}
            </button>
          )}
          <button
            type="button"
            onClick={openNewArticleEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.admin.newArticle}</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E2DFD7] dark:border-[#23262B] text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.admin.logout}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={`mb-6 px-4 py-3 border text-xs flex items-center justify-between gap-4 ${
            notice.type === 'success'
              ? 'border-[#16A34A]/40 bg-[#16A34A]/10 text-[#14532D] dark:text-[#4ADE80]'
              : 'border-[#DC2626]/40 bg-[#DC2626]/10 text-[#991B1B] dark:text-[#F87171]'
          }`}
        >
          <span className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Workspace Layout: 240px Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <nav aria-label={t.admin.panelTitle} className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
            {[
              { id: 'dashboard', label: t.admin.tabs.dashboard, icon: Layers },
              { id: 'articles', label: t.admin.tabs.articles, icon: FileText },
              { id: 'categories', label: t.admin.tabs.categories, icon: FolderOpen },
              { id: 'authors', label: t.admin.tabs.authors, icon: Users },
              { id: 'social', label: t.admin.tabs.social, icon: Share2 },
              { id: 'settings', label: t.admin.tabs.settings, icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id as AdminTab);
                    if (item.id !== 'articles') setEditingArticle(null);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-xs font-semibold text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E]'
                      : 'text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Firestore Status Card */}
          <div className="mt-4 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-4 text-xs space-y-1.5">
            <p className="font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
              {t.admin.dbCardTitle}
            </p>
            <p className="text-[#52524E] dark:text-[#A0A3A9]">
              {firebaseUser
                ? firestoreSeeded
                  ? t.admin.dbSynced
                  : t.admin.dbReady
                : t.admin.dbLocal}
            </p>
          </div>
        </aside>

        <div className="lg:col-span-9">
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: t.admin.kpis.published, value: publishedCount },
                  { label: t.admin.kpis.drafts, value: draftCount },
                  { label: t.admin.kpis.categories, value: categories.length },
                  { label: t.admin.kpis.authors, value: authors.length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-5"
                  >
                    <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] mb-1">{kpi.label}</p>
                    <p className="font-mono text-3xl font-medium text-[#0E0E0E] dark:text-[#F3F2EE] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619]">
                <div className="px-5 py-4 border-b border-[#E2DFD7] dark:border-[#23262B] flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                    {t.admin.latestInNewsroom}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('articles')}
                    className="text-xs font-semibold text-[#8C1D24] dark:text-[#E05D64] hover:underline cursor-pointer"
                  >
                    {t.admin.manageAll}
                  </button>
                </div>
                <div className="divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                  {articles.slice(0, 6).map((art) => (
                    <div
                      key={art.id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-0.5">
                          <span className="font-semibold text-[#8C1D24] dark:text-[#E05D64]">
                            {art.categoryName}
                          </span>{' '}
                          · {art.status === 'published' ? t.admin.status.published : art.status === 'draft' ? t.admin.status.draft : t.admin.status.archived} ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatEditorialDate(art.publishedAt, language)}
                          </span>
                        </p>
                        <p className="font-serif text-sm font-medium text-[#0E0E0E] dark:text-[#F3F2EE] truncate">
                          {art.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingArticle(art);
                            setActiveTab('articles');
                          }}
                          className="px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] cursor-pointer"
                        >
                          {t.admin.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() => openPublishModal(art)}
                          className="px-3 py-1.5 bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer"
                        >
                          {t.admin.publishSocial}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ARTICLES LIST OR EDITOR */}
          {activeTab === 'articles' && !editingArticle && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-[#EAE7DF] dark:bg-[#141619] border border-[#E2DFD7] dark:border-[#23262B]">
                  {[
                    { id: 'all', label: t.admin.status.all },
                    { id: 'published', label: t.admin.status.published },
                    { id: 'draft', label: t.admin.status.draft },
                    { id: 'archived', label: t.admin.status.archived },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setArticleFilter(tab.id as 'all' | ArticleStatus)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        articleFilter === tab.id
                          ? 'bg-white dark:bg-[#0B0C0E] text-[#0E0E0E] dark:text-[#F3F2EE]'
                          : 'text-[#52524E] dark:text-[#A0A3A9]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder={t.admin.filterPlaceholder}
                  className="px-3.5 py-2 text-xs bg-white dark:bg-[#141619] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] w-full sm:w-64 focus:outline-none focus:border-[#0E0E0E]"
                />
              </div>

              <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                {filteredArticles.map((art) => (
                  <div
                    key={art.id}
                    className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-1">
                        <span className="font-semibold text-[#8C1D24] dark:text-[#E05D64]">
                          {art.categoryName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{art.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {art.status === 'published'
                            ? t.admin.status.published
                            : art.status === 'draft'
                            ? t.admin.status.draft
                            : t.admin.status.archived}
                        </span>
                        {art.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                              {t.admin.featuredHero}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="font-serif text-base font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                        {art.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                      <Link
                        to={`/artigo/${art.slug}`}
                        className="p-2 border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E]"
                        title={t.admin.preview}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openPublishModal(art)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E] cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>{t.admin.socialBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingArticle(art)}
                        className="px-3 py-1.5 bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer"
                      >
                        {t.admin.edit}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteArticle(art.id);
                          showToast('success', 'Reportagem removida.');
                        }}
                        className="p-2 border border-[#E2DFD7] dark:border-[#23262B] text-[#8C1D24] dark:text-[#F87171] hover:border-[#8C1D24] cursor-pointer"
                        title={t.comments.deleteBtn}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTICLE RICH EDITOR */}
          {activeTab === 'articles' && editingArticle && (
            <form
              onSubmit={handleSaveArticle}
              className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2DFD7] dark:border-[#23262B]">
                <h2 className="font-serif text-xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                  {t.admin.editorTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.admin.preview}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPublishModal(editingArticle)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#8C1D24] text-[#8C1D24] dark:border-[#E05D64] dark:text-[#E05D64] cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.admin.publishSocial}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingArticle(null)}
                    className="px-3.5 py-2 text-xs border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                  >
                    {t.admin.cancel}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Título da Reportagem</label>
                  <input
                    type="text"
                    value={editingArticle.title}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        title: e.target.value,
                        slug: slugify(e.target.value),
                      })
                    }
                    required
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">Slug (URL)</label>
                  <input
                    type="text"
                    value={editingArticle.slug}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, slug: slugify(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 text-xs font-mono bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Categoria</label>
                    <select
                      value={editingArticle.categoryId}
                      onChange={(e) => {
                        const cat = categories.find((c) => c.id === e.target.value);
                        if (cat) {
                          setEditingArticle({
                            ...editingArticle,
                            categoryId: cat.id,
                            categoryName: cat.name,
                            categorySlug: cat.slug,
                          });
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Autor</label>
                    <select
                      value={editingArticle.authorId}
                      onChange={(e) => {
                        const aut = authors.find((a) => a.id === e.target.value);
                        if (aut) {
                          setEditingArticle({
                            ...editingArticle,
                            authorId: aut.id,
                            authorName: aut.name,
                            authorRole: aut.role,
                          });
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                    >
                      {authors.map((aut) => (
                        <option key={aut.id} value={aut.id}>
                          {aut.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Linha Fina (Subtítulo)</label>
                  <input
                    type="text"
                    value={editingArticle.subtitle}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, subtitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Resumo (Chamada de Capa)</label>
                  <textarea
                    rows={2}
                    value={editingArticle.excerpt}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, excerpt: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>

                {/* Image Upload & Asset Picker */}
                <div className="md:col-span-2 border border-[#E2DFD7] dark:border-[#23262B] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" />
                      <span>Imagem de Capa & Upload</span>
                    </span>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Enviando...' : 'Fazer Upload de Imagem'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleUploadImage}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editingArticle.coverImage || ''}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, coverImage: e.target.value })
                      }
                      placeholder="URL da imagem ou /uploads/..."
                      className="px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                    />
                    <input
                      type="text"
                      value={editingArticle.coverCaption || ''}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, coverCaption: e.target.value })
                      }
                      placeholder="Legenda editorial da fotografia"
                      className="px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {EDITORIAL_GALLERY.map((g) => (
                      <button
                        key={g.url}
                        type="button"
                        onClick={() => setEditingArticle({ ...editingArticle, coverImage: g.url })}
                        className="px-2.5 py-1 text-[11px] border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E] cursor-pointer"
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rich Editor Toolbar & Content */}
                <div className="md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-xs font-semibold">Corpo da Reportagem</label>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => insertFormatSnippet('<p>', '</p>')}
                        className="px-2 py-1 border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                      >
                        Parágrafo
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatSnippet('<h2>', '</h2>')}
                        className="px-2 py-1 border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                      >
                        Subtítulo H2
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatSnippet('<blockquote>', '</blockquote>')}
                        className="px-2 py-1 border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                      >
                        Citação
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatSnippet('<strong>', '</strong>')}
                        className="px-2 py-1 border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                      >
                        Negrito
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={12}
                    value={editingArticle.content}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, content: e.target.value })
                    }
                    className="w-full px-3.5 py-3 text-sm font-mono bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] leading-relaxed"
                  />
                </div>

                <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2DFD7] dark:border-[#23262B]">
                  <div className="flex flex-wrap items-center gap-5 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <span>Status:</span>
                      <select
                        value={editingArticle.status}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            status: e.target.value as ArticleStatus,
                          })
                        }
                        className="px-2.5 py-1.5 bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                      >
                        <option value="draft">Rascunho</option>
                        <option value="published">Publicada</option>
                        <option value="archived">Arquivada</option>
                      </select>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingArticle.featured}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, featured: e.target.checked })
                        }
                      />
                      <span>Manchete Hero</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingArticle.isBreaking}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, isBreaking: e.target.checked })
                        }
                      />
                      <span>Urgente (Ticker)</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingArticle}
                    className="px-6 py-2.5 text-xs font-semibold bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 cursor-pointer disabled:opacity-60"
                  >
                    {savingArticle ? t.admin.saving : t.admin.saveArticle}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const id = catForm.id || `cat-${slugify(catForm.name)}`;
                  await saveCategory({
                    ...catForm,
                    id,
                    slug: slugify(catForm.slug || catForm.name),
                  });
                  setCatForm({ id: '', name: '', slug: '', description: '', order: categories.length + 1 });
                  showToast('success', 'Categoria salva.');
                }}
                className="md:col-span-5 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-5 space-y-4 h-fit"
              >
                <h2 className="font-serif text-lg font-semibold">Nova / Editar Categoria</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nome</label>
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) =>
                      setCatForm({ ...catForm, name: e.target.value, slug: slugify(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Slug</label>
                  <input
                    type="text"
                    required
                    value={catForm.slug}
                    onChange={(e) => setCatForm({ ...catForm, slug: slugify(e.target.value) })}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Descrição</label>
                  <textarea
                    rows={2}
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer"
                >
                  Salvar Categoria
                </button>
              </form>

              <div className="md:col-span-7 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                {categories.map((c) => (
                  <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-serif text-base font-semibold">{c.name}</p>
                      <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">{c.description}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => setCatForm(c)}
                        className="px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteCategory(c.id);
                          showToast('success', 'Categoria removida.');
                        }}
                        className="p-1.5 text-[#8C1D24] dark:text-[#F87171] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: AUTHORS */}
          {activeTab === 'authors' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const id = authorForm.id || `aut-${slugify(authorForm.name)}`;
                  const initials =
                    authorForm.initials ||
                    authorForm.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();
                  await saveAuthor({ ...authorForm, id, initials });
                  setAuthorForm({ id: '', name: '', role: '', bio: '', initials: '', beat: '' });
                  showToast('success', 'Autor salvo.');
                }}
                className="md:col-span-5 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-5 space-y-4 h-fit"
              >
                <h2 className="font-serif text-lg font-semibold">Novo / Editar Autor</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={authorForm.name}
                    onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Cargo Editorial</label>
                  <input
                    type="text"
                    required
                    value={authorForm.role}
                    onChange={(e) => setAuthorForm({ ...authorForm, role: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Biografia Curta</label>
                  <textarea
                    rows={3}
                    value={authorForm.bio}
                    onChange={(e) => setAuthorForm({ ...authorForm, bio: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer"
                >
                  Salvar Autor
                </button>
              </form>

              <div className="md:col-span-7 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                {authors.map((au) => (
                  <div key={au.id} className="p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-serif text-base font-semibold">{au.name}</p>
                      <p className="text-xs text-[#8C1D24] dark:text-[#E05D64] mb-1">{au.role}</p>
                      <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">{au.bio}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => setAuthorForm(au)}
                        className="px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAuthor(au.id);
                          showToast('success', 'Autor removido.');
                        }}
                        className="p-1.5 text-[#8C1D24] dark:text-[#F87171] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: REDES SOCIAIS (META) — Interface Simples e Intuitiva */}
          {activeTab === 'social' && (
            <div className="space-y-6">
              <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-6">
                <div className="pb-5 mb-6 border-b border-[#E2DFD7] dark:border-[#23262B]">
                  <h2 className="font-serif text-2xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                    {t.admin.socialUi.heading}
                  </h2>
                  <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] mt-1">
                    {t.admin.socialUi.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Facebook Card */}
                  <div className="border border-[#E2DFD7] dark:border-[#23262B] p-6 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <h3 className="font-serif text-lg font-semibold uppercase tracking-wider text-[#0E0E0E] dark:text-[#F3F2EE]">
                          {t.admin.socialUi.facebookTitle}
                        </h3>
                        <span
                          className={`text-xs font-semibold ${
                            socialStatus?.facebook.connected
                              ? 'text-[#16A34A]'
                              : 'text-[#52524E] dark:text-[#A0A3A9]'
                          }`}
                        >
                          {t.admin.socialUi.statusLabel}{' '}
                          {socialStatus?.facebook.connected
                            ? t.admin.socialUi.connected
                            : t.admin.socialUi.notConnected}
                        </span>
                      </div>

                      {socialStatus?.facebook.connected ? (
                        <div className="flex items-center gap-3.5 text-xs text-[#52524E] dark:text-[#A0A3A9]">
                          {sanitizeImageUrl(socialStatus.facebook.profilePictureUrl) && (
                            <img
                              src={sanitizeImageUrl(socialStatus.facebook.profilePictureUrl) ?? undefined}
                              alt={socialStatus.facebook.accountName || 'Facebook'}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-full object-cover border border-[#E2DFD7] dark:border-[#23262B] shrink-0"
                            />
                          )}
                          <div className="space-y-1 min-w-0">
                            <p className="truncate">
                              {t.admin.socialUi.pageLabel}{' '}
                              <strong className="text-[#0E0E0E] dark:text-[#F3F2EE]">
                                {socialStatus.facebook.accountName}
                              </strong>
                            </p>
                            {socialStatus.facebook.connectedAt && (
                              <p>
                                {t.admin.socialUi.connectedOn}{' '}
                                {formatEditorialDate(socialStatus.facebook.connectedAt, language, true)}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] leading-relaxed">
                          {t.admin.socialUi.facebookHint}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={socialLoading}
                        onClick={() => handleConnectMeta('facebook')}
                        className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 cursor-pointer disabled:opacity-60"
                      >
                        {socialStatus?.facebook.connected
                          ? t.admin.socialUi.switchFacebook
                          : t.admin.socialUi.connectFacebook}
                      </button>
                      {socialStatus?.facebook.connected && (
                        <button
                          type="button"
                          onClick={() => handleDisconnectMeta('facebook')}
                          className="px-3.5 py-2.5 text-xs border border-[#E2DFD7] dark:border-[#23262B] text-[#8C1D24] dark:text-[#F87171] hover:border-[#8C1D24] cursor-pointer"
                        >
                          {t.admin.socialUi.disconnect}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Instagram Card */}
                  <div className="border border-[#E2DFD7] dark:border-[#23262B] p-6 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <h3 className="font-serif text-lg font-semibold uppercase tracking-wider text-[#0E0E0E] dark:text-[#F3F2EE]">
                          {t.admin.socialUi.instagramTitle}
                        </h3>
                        <span
                          className={`text-xs font-semibold ${
                            socialStatus?.instagram.connected
                              ? 'text-[#16A34A]'
                              : 'text-[#52524E] dark:text-[#A0A3A9]'
                          }`}
                        >
                          {t.admin.socialUi.statusLabel}{' '}
                          {socialStatus?.instagram.connected
                            ? t.admin.socialUi.connected
                            : t.admin.socialUi.notConnected}
                        </span>
                      </div>

                      {socialStatus?.instagram.connected ? (
                        <div className="flex items-center gap-3.5 text-xs text-[#52524E] dark:text-[#A0A3A9]">
                          {sanitizeImageUrl(socialStatus.instagram.profilePictureUrl) && (
                            <img
                              src={sanitizeImageUrl(socialStatus.instagram.profilePictureUrl) ?? undefined}
                              alt={
                                socialStatus.instagram.username ||
                                socialStatus.instagram.accountName ||
                                'Instagram'
                              }
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-full object-cover border border-[#E2DFD7] dark:border-[#23262B] shrink-0"
                            />
                          )}
                          <div className="space-y-1 min-w-0">
                            <p className="truncate">
                              {t.admin.socialUi.accountLabel}{' '}
                              <strong className="text-[#0E0E0E] dark:text-[#F3F2EE]">
                                @{socialStatus.instagram.username || socialStatus.instagram.accountName}
                              </strong>
                            </p>
                            {socialStatus.instagram.linkedPageName && (
                              <p className="truncate">
                                {t.admin.socialUi.linkedPageLabel}{' '}
                                <span className="text-[#0E0E0E] dark:text-[#F3F2EE]">
                                  {socialStatus.instagram.linkedPageName}
                                </span>
                              </p>
                            )}
                            {socialStatus.instagram.connectedAt && (
                              <p>
                                {t.admin.socialUi.connectedOn}{' '}
                                {formatEditorialDate(socialStatus.instagram.connectedAt, language, true)}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] leading-relaxed">
                          {t.admin.socialUi.instagramHint}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={socialLoading}
                        onClick={() => handleConnectMeta('instagram')}
                        className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 cursor-pointer disabled:opacity-60"
                      >
                        {socialStatus?.instagram.connected
                          ? t.admin.socialUi.switchInstagram
                          : t.admin.socialUi.connectInstagram}
                      </button>
                      {socialStatus?.instagram.connected && (
                        <button
                          type="button"
                          onClick={() => handleDisconnectMeta('instagram')}
                          className="px-3.5 py-2.5 text-xs border border-[#E2DFD7] dark:border-[#23262B] text-[#8C1D24] dark:text-[#F87171] hover:border-[#8C1D24] cursor-pointer"
                        >
                          {t.admin.socialUi.disconnect}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveSettings(settingsForm);
                showToast('success', t.admin.settingsSaved);
              }}
              className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-6 space-y-5"
            >
              <div className="flex items-center gap-2 pb-4 border-b border-[#E2DFD7] dark:border-[#23262B]">
                <Globe className="w-4 h-4 text-[#8C1D24] dark:text-[#E05D64]" />
                <h2 className="font-serif text-xl font-semibold">{t.admin.settingsTitle}</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.siteNameLabel}</label>
                  <input
                    type="text"
                    value={settingsForm.siteName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.editionLabel}</label>
                  <input
                    type="text"
                    value={settingsForm.editionLabel}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, editionLabel: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.taglineLabel}</label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.footerAboutLabel}</label>
                  <textarea
                    rows={3}
                    value={settingsForm.footerAbout}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, footerAbout: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.contactEmailLabel}</label>
                  <input
                    type="email"
                    value={settingsForm.contactEmail}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.instagramUrlLabel}</label>
                  <input
                    type="url"
                    value={settingsForm.instagramUrl || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                    }
                    placeholder="https://instagram.com/seuperfil"
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.whatsappUrlLabel}</label>
                  <input
                    type="url"
                    value={settingsForm.whatsappUrl || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappUrl: e.target.value })
                    }
                    placeholder="https://wa.me/55..."
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.admin.facebookUrlLabel}</label>
                  <input
                    type="url"
                    value={settingsForm.facebookUrl || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                    }
                    placeholder="https://facebook.com/suapagina"
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
                  />
                </div>
                <div className="flex items-center gap-6 pt-5 text-xs sm:col-span-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.breakingTickerEnabled}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          breakingTickerEnabled: e.target.checked,
                        })
                      }
                    />
                    <span>{t.admin.enableTicker}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.newsletterEnabled}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          newsletterEnabled: e.target.checked,
                        })
                      }
                    />
                    <span>{t.admin.enableNewsletter}</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer"
              >
                {t.admin.saveSettings}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Article Preview Modal */}
      {previewOpen && editingArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/70 overflow-y-auto px-4 py-10"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="max-w-3xl mx-auto bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E2DFD7] dark:border-[#23262B]">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#8C1D24] dark:text-[#E05D64]">
                Pré-visualização Editorial
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h2 className="font-serif text-3xl font-semibold mb-3">{editingArticle.title}</h2>
            <p className="text-base text-[#52524E] dark:text-[#A0A3A9] mb-6">
              {editingArticle.subtitle}
            </p>
            {editingArticle.coverImage && (
              <ArticleImage
                src={editingArticle.coverImage}
                alt={editingArticle.title}
                aspectClass="aspect-[16/9]"
                className="mb-6"
              />
            )}
            <EditorialProse content={editingArticle.content} />
          </div>
        </div>
      )}

      {/* One-Click Publish to Social Networks Modal */}
      {publishTargetArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPublishTargetArticle(null)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#141619] border border-[#E2DFD7] dark:border-[#23262B] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2DFD7] dark:border-[#23262B]">
              <h2 className="font-serif text-xl font-semibold">Publicar nas Redes</h2>
              <button
                type="button"
                onClick={() => setPublishTargetArticle(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
              Matéria: <strong className="text-[#0E0E0E] dark:text-[#F3F2EE]">{publishTargetArticle.title}</strong>
            </p>

            <div className="flex items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={publishTargets.facebook}
                  onChange={(e) =>
                    setPublishTargets({ ...publishTargets, facebook: e.target.checked })
                  }
                />
                <span>
                  Facebook Page{' '}
                  {socialStatus?.facebook.connected ? '(Conectada)' : '(Não conectada)'}
                </span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={publishTargets.instagram}
                  onChange={(e) =>
                    setPublishTargets({ ...publishTargets, instagram: e.target.checked })
                  }
                />
                <span>
                  Instagram Business{' '}
                  {socialStatus?.instagram.connected ? '(Conectada)' : '(Não conectada)'}
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Legenda da Publicação</label>
              <textarea
                rows={4}
                value={publishCaption}
                onChange={(e) => setPublishCaption(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B]"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPublishTargetArticle(null)}
                className="px-4 py-2 text-xs border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={publishingSocial}
                onClick={handlePublishSocial}
                className="px-5 py-2 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] cursor-pointer disabled:opacity-60"
              >
                {publishingSocial ? 'Publicando...' : 'Publicar Agora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase.ts';
import {
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_SETTINGS,
} from '../data/seedContent.ts';
import {
  translateAuthor,
  translateCategory,
  translateSettings,
  UI_TRANSLATIONS,
  type UiDictionary,
} from '../i18n/translations.ts';
import {
  applyStaticArticleTranslation,
  STATIC_ARTICLE_TRANSLATIONS,
  type ArticleLocalizedFields,
} from '../i18n/articleTranslations.ts';
import type { Article, Author, Category, LanguageCode, SiteSettings } from '../types/portal.ts';

interface PortalContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: UiDictionary;
  articles: Article[];
  publishedArticles: Article[];
  categories: Category[];
  authors: Author[];
  settings: SiteSettings;
  rawArticles: Article[];
  rawCategories: Category[];
  rawAuthors: Author[];
  rawSettings: SiteSettings;
  loading: boolean;
  firestoreSeeded: boolean;
  firebaseUser: User | null;
  authReady: boolean;
  serverAdminToken: string | null;
  serverAdminEmail: string | null;
  isAdminAuthenticated: boolean;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  setServerSession: (token: string | null, email: string | null) => void;
  getAuthHeaderToken: () => Promise<string | null>;
  signInWithGoogleAdmin: () => Promise<void>;
  signInFirebaseEmail: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  saveArticle: (article: Article) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveAuthor: (author: Author) => Promise<void>;
  deleteAuthor: (id: string) => Promise<void>;
  saveSettings: (nextSettings: SiteSettings) => Promise<void>;
  subscribeNewsletter: (email: string, source?: string) => Promise<void>;
  seedFirestoreFromInitialData: () => Promise<void>;
  refreshServerCms: () => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('cm-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('cm-lang');
      if (saved === 'pt-BR' || saved === 'it' || saved === 'en' || saved === 'fr') {
        return saved;
      }
      return 'pt-BR';
    } catch {
      return 'pt-BR';
    }
  });

  const [dynamicTranslations, setDynamicTranslations] = useState<
    Record<string, ArticleLocalizedFields>
  >(() => {
    try {
      const raw = localStorage.getItem('cm-dynamic-i18n-v1');
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  const [articles, setArticles] = useState<Article[]>(SEED_ARTICLES);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [authors, setAuthors] = useState<Author[]>(SEED_AUTHORS);
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [firestoreSeeded, setFirestoreSeeded] = useState(false);
  const [loading, setLoading] = useState(true);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Server-issued Bearer token held strictly in React memory (never localStorage/sessionStorage)
  const [serverAdminToken, setServerAdminToken] = useState<string | null>(null);
  const [serverAdminEmail, setServerAdminEmail] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Apply Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('cm-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('cm-lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const refreshServerCms = useCallback(async () => {
    try {
      const endpoint = serverAdminToken ? '/api/cms/admin/all' : '/api/cms/bootstrap';
      const headers: Record<string, string> = {};
      if (serverAdminToken) {
        headers.Authorization = `Bearer ${serverAdminToken}`;
      }
      const res = await fetch(endpoint, { headers });
      if (res.ok) {
        const data = (await res.json()) as {
          articles?: Article[];
          categories?: Category[];
          authors?: Author[];
          settings?: SiteSettings;
        };
        if (!firestoreSeeded) {
          if (data.articles?.length) setArticles(data.articles);
          if (data.categories?.length) setCategories(data.categories);
          if (data.authors?.length) setAuthors(data.authors);
          if (data.settings) setSettings(data.settings);
        }
      }
    } catch {
      // Graceful fallback to initial seed content
    }
  }, [serverAdminToken, firestoreSeeded]);

  // Initial server CMS sync when Firestore has not been seeded yet
  useEffect(() => {
    refreshServerCms();
  }, [refreshServerCms]);

  // Firestore real-time subscriptions
  useEffect(() => {
    if (!authReady) return;

    const isFirebaseAdmin = Boolean(
      firebaseUser?.emailVerified &&
        (firebaseUser.email === 'jonasweb2rj@gmail.com' ||
          firebaseUser.email === 'admin@x.com')
    );

    const articlesQuery = isFirebaseAdmin
      ? collection(db, 'articles')
      : query(collection(db, 'articles'), where('status', '==', 'published'));

    const unsubArticles = onSnapshot(
      articlesQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Article[] = snapshot.docs.map((d) => ({
            ...(d.data() as Omit<Article, 'id'>),
            id: d.id,
          }));
          list.sort(
            (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
          );
          setArticles(list);
          setFirestoreSeeded(true);
        }
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        if (isFirebaseAdmin) {
          handleFirestoreError(error, OperationType.LIST, 'articles');
        }
      }
    );

    const unsubCategories = onSnapshot(
      collection(db, 'categories'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Category[] = snapshot.docs.map((d) => ({
            ...(d.data() as Omit<Category, 'id'>),
            id: d.id,
          }));
          list.sort((a, b) => a.order - b.order);
          setCategories(list);
        }
      },
      (error) => {
        if (isFirebaseAdmin) {
          handleFirestoreError(error, OperationType.LIST, 'categories');
        }
      }
    );

    const unsubAuthors = onSnapshot(
      collection(db, 'authors'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Author[] = snapshot.docs.map((d) => ({
            ...(d.data() as Omit<Author, 'id'>),
            id: d.id,
          }));
          setAuthors(list);
        }
      },
      (error) => {
        if (isFirebaseAdmin) {
          handleFirestoreError(error, OperationType.LIST, 'authors');
        }
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'general'),
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...(snap.data() as Omit<SiteSettings, 'id'>), id: snap.id });
        }
      },
      (error) => {
        if (isFirebaseAdmin) {
          handleFirestoreError(error, OperationType.GET, 'settings/general');
        }
      }
    );

    return () => {
      unsubArticles();
      unsubCategories();
      unsubAuthors();
      unsubSettings();
    };
  }, [authReady, firebaseUser]);

  const seedFirestoreFromInitialData = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('Conecte sua conta Firebase (Google) para sincronizar o banco em nuvem.');
    }
    const uid = auth.currentUser.uid;
    try {
      const existingCats = await getDocs(collection(db, 'categories'));
      const batch = writeBatch(db);

      if (existingCats.empty) {
        for (const cat of categories) {
          batch.set(doc(db, 'categories', cat.id), {
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            order: cat.order,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      const existingAuthors = await getDocs(collection(db, 'authors'));
      if (existingAuthors.empty) {
        for (const aut of authors) {
          batch.set(doc(db, 'authors', aut.id), {
            name: aut.name,
            role: aut.role,
            bio: aut.bio,
            initials: aut.initials,
            beat: aut.beat || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      const existingArticles = await getDocs(collection(db, 'articles'));
      if (existingArticles.empty) {
        for (const art of articles) {
          batch.set(doc(db, 'articles', art.id), {
            title: art.title,
            slug: art.slug,
            subtitle: art.subtitle,
            excerpt: art.excerpt,
            content: art.content,
            coverImage: art.coverImage || '',
            coverCaption: art.coverCaption || '',
            categoryId: art.categoryId,
            categoryName: art.categoryName,
            categorySlug: art.categorySlug,
            authorId: art.authorId,
            authorName: art.authorName,
            authorRole: art.authorRole || '',
            status: art.status,
            featured: art.featured,
            isBreaking: art.isBreaking,
            readingTime: art.readingTime,
            views: art.views,
            publishedAt: art.publishedAt,
            createdByUid: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      batch.set(doc(db, 'settings', 'general'), {
        siteName: settings.siteName,
        tagline: settings.tagline,
        editionLabel: settings.editionLabel,
        breakingTickerEnabled: settings.breakingTickerEnabled,
        newsletterEnabled: settings.newsletterEnabled,
        footerAbout: settings.footerAbout,
        contactEmail: settings.contactEmail,
        facebookUrl: settings.facebookUrl || '',
        instagramUrl: settings.instagramUrl || '',
        whatsappUrl: settings.whatsappUrl || '',
        updatedAt: serverTimestamp(),
      });

      if (auth.currentUser.email) {
        batch.set(doc(db, 'admins', uid), {
          email: auth.currentUser.email,
          role: 'admin',
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();
      setFirestoreSeeded(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed_batch');
    }
  }, [articles, authors, categories, settings]);

  // Auto-seed Firestore once on first verified Firebase Admin sign-in if empty
  useEffect(() => {
    const isVerifiedAdmin = Boolean(
      firebaseUser?.emailVerified &&
        (firebaseUser.email === 'jonasweb2rj@gmail.com' ||
          firebaseUser.email === 'admin@x.com')
    );
    if (!isVerifiedAdmin || firestoreSeeded) return;
    getDocs(query(collection(db, 'articles'), where('status', '==', 'published')))
      .then((snap) => {
        if (snap.empty) {
          seedFirestoreFromInitialData().catch(() => {
            // Handled cleanly inside seedFirestoreFromInitialData
          });
        }
      })
      .catch(() => {
        // Ignore initial probe error
      });
  }, [firebaseUser, firestoreSeeded, seedFirestoreFromInitialData]);

  const setServerSession = useCallback((token: string | null, email: string | null) => {
    setServerAdminToken(token);
    setServerAdminEmail(email);
  }, []);

  const getAuthHeaderToken = useCallback(async (): Promise<string | null> => {
    if (serverAdminToken) return serverAdminToken;
    if (auth.currentUser) {
      return await auth.currentUser.getIdToken();
    }
    return null;
  }, [serverAdminToken]);

  const signInWithGoogleAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInFirebaseEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const logoutAdmin = useCallback(async () => {
    setServerAdminToken(null);
    setServerAdminEmail(null);
    if (auth.currentUser) {
      await firebaseSignOut(auth);
    }
  }, []);

  const isFirebaseAdmin = Boolean(
    firebaseUser?.emailVerified &&
      (firebaseUser.email === 'jonasweb2rj@gmail.com' || firebaseUser.email === 'admin@x.com')
  );
  const isAdminAuthenticated = Boolean(serverAdminToken) || isFirebaseAdmin;

  // CRUD Mutations (Firestore when Firebase Admin connected; Express CMS fallback when using server Bearer session)
  const saveArticle = useCallback(
    async (article: Article) => {
      if (isFirebaseAdmin && auth.currentUser) {
        const existing = articles.find((a) => a.id === article.id);
        const ref = doc(db, 'articles', article.id);
        try {
          if (existing && firestoreSeeded) {
            await updateDoc(ref, {
              title: article.title.slice(0, 220),
              slug: article.slug.slice(0, 220),
              subtitle: article.subtitle.slice(0, 400),
              excerpt: article.excerpt.slice(0, 500),
              content: article.content.slice(0, 60000),
              coverImage: (article.coverImage || '').slice(0, 1000),
              coverCaption: (article.coverCaption || '').slice(0, 300),
              categoryId: article.categoryId,
              categoryName: article.categoryName.slice(0, 80),
              categorySlug: article.categorySlug.slice(0, 80),
              authorId: article.authorId,
              authorName: article.authorName.slice(0, 120),
              authorRole: (article.authorRole || '').slice(0, 120),
              status: article.status,
              featured: article.featured,
              isBreaking: article.isBreaking,
              readingTime: article.readingTime,
              views: article.views,
              publishedAt: article.publishedAt,
              ...(article.facebookPostId ? { facebookPostId: article.facebookPostId } : {}),
              ...(article.instagramMediaId ? { instagramMediaId: article.instagramMediaId } : {}),
              ...(article.socialSyncedAt ? { socialSyncedAt: article.socialSyncedAt } : {}),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              title: article.title.slice(0, 220),
              slug: article.slug.slice(0, 220),
              subtitle: article.subtitle.slice(0, 400),
              excerpt: article.excerpt.slice(0, 500),
              content: article.content.slice(0, 60000),
              coverImage: (article.coverImage || '').slice(0, 1000),
              coverCaption: (article.coverCaption || '').slice(0, 300),
              categoryId: article.categoryId,
              categoryName: article.categoryName.slice(0, 80),
              categorySlug: article.categorySlug.slice(0, 80),
              authorId: article.authorId,
              authorName: article.authorName.slice(0, 120),
              authorRole: (article.authorRole || '').slice(0, 120),
              status: article.status,
              featured: article.featured,
              isBreaking: article.isBreaking,
              readingTime: article.readingTime,
              views: article.views,
              publishedAt: article.publishedAt,
              createdByUid: auth.currentUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `articles/${article.id}`);
        }
      }

      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      const res = await fetch('/api/cms/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(article),
      });
      if (!res.ok) throw new Error('Erro ao salvar artigo.');
      setArticles((prev) => {
        const idx = prev.findIndex((a) => a.id === article.id);
        const next = idx >= 0 ? prev.map((a) => (a.id === article.id ? article : a)) : [article, ...prev];
        return [...next].sort(
          (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        );
      });
    },
    [articles, firestoreSeeded, getAuthHeaderToken, isFirebaseAdmin]
  );

  const deleteArticle = useCallback(
    async (id: string) => {
      if (isFirebaseAdmin && firestoreSeeded) {
        try {
          await deleteDoc(doc(db, 'articles', id));
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `articles/${id}`);
        }
      }
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      await fetch(`/api/cms/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setArticles((prev) => prev.filter((a) => a.id !== id));
    },
    [firestoreSeeded, getAuthHeaderToken, isFirebaseAdmin]
  );

  const saveCategory = useCallback(
    async (category: Category) => {
      if (isFirebaseAdmin) {
        const existsInDb = firestoreSeeded && categories.some((c) => c.id === category.id);
        try {
          if (existsInDb) {
            await updateDoc(doc(db, 'categories', category.id), {
              name: category.name.slice(0, 80),
              slug: category.slug.slice(0, 80),
              description: category.description.slice(0, 300),
              order: category.order,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'categories', category.id), {
              name: category.name.slice(0, 80),
              slug: category.slug.slice(0, 80),
              description: category.description.slice(0, 300),
              order: category.order,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `categories/${category.id}`);
        }
      }
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      await fetch('/api/cms/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(category),
      });
      setCategories((prev) => {
        const idx = prev.findIndex((c) => c.id === category.id);
        const next = idx >= 0 ? prev.map((c) => (c.id === category.id ? category : c)) : [...prev, category];
        return [...next].sort((a, b) => a.order - b.order);
      });
    },
    [categories, firestoreSeeded, getAuthHeaderToken, isFirebaseAdmin]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (isFirebaseAdmin && firestoreSeeded) {
        try {
          await deleteDoc(doc(db, 'categories', id));
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
        }
      }
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      await fetch(`/api/cms/categories/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories((prev) => prev.filter((c) => c.id !== id));
    },
    [firestoreSeeded, getAuthHeaderToken, isFirebaseAdmin]
  );

  const saveAuthor = useCallback(
    async (author: Author) => {
      if (isFirebaseAdmin) {
        const existsInDb = firestoreSeeded && authors.some((a) => a.id === author.id);
        try {
          if (existsInDb) {
            await updateDoc(doc(db, 'authors', author.id), {
              name: author.name.slice(0, 120),
              role: author.role.slice(0, 120),
              bio: author.bio.slice(0, 500),
              initials: author.initials.slice(0, 4),
              beat: (author.beat || '').slice(0, 80),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'authors', author.id), {
              name: author.name.slice(0, 120),
              role: author.role.slice(0, 120),
              bio: author.bio.slice(0, 500),
              initials: author.initials.slice(0, 4),
              beat: (author.beat || '').slice(0, 80),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `authors/${author.id}`);
        }
      }
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      await fetch('/api/cms/authors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(author),
      });
      setAuthors((prev) => {
        const idx = prev.findIndex((a) => a.id === author.id);
        return idx >= 0 ? prev.map((a) => (a.id === author.id ? author : a)) : [...prev, author];
      });
    },
    [authors, firestoreSeeded, getAuthHeaderToken, isFirebaseAdmin]
  );

  const deleteAuthor = useCallback(
    async (id: string) => {
      if (isFirebaseAdmin && firestoreSeeded) {
        try {
          await deleteDoc(doc(db, 'authors', id));
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `authors/${id}`);
        }
      }
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      await fetch(`/api/cms/authors/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setAuthors((prev) => prev.filter((a) => a.id !== id));
    },
    [firestoreSeeded, getAuthHeaderToken, isFirebaseAdmin]
  );

  const saveSettings = useCallback(
    async (nextSettings: SiteSettings) => {
      if (isFirebaseAdmin) {
        try {
          await setDoc(doc(db, 'settings', 'general'), {
            siteName: nextSettings.siteName.slice(0, 100),
            tagline: nextSettings.tagline.slice(0, 200),
            editionLabel: nextSettings.editionLabel.slice(0, 80),
            breakingTickerEnabled: nextSettings.breakingTickerEnabled,
            newsletterEnabled: nextSettings.newsletterEnabled,
            footerAbout: nextSettings.footerAbout.slice(0, 500),
            contactEmail: nextSettings.contactEmail.slice(0, 160),
            facebookUrl: (nextSettings.facebookUrl || '').slice(0, 300),
            instagramUrl: (nextSettings.instagramUrl || '').slice(0, 300),
            whatsappUrl: (nextSettings.whatsappUrl || '').slice(0, 300),
            updatedAt: serverTimestamp(),
          });
          setSettings(nextSettings);
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'settings/general');
        }
      }
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Sessão administrativa expirada.');
      await fetch('/api/cms/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextSettings),
      });
      setSettings(nextSettings);
    },
    [getAuthHeaderToken, isFirebaseAdmin]
  );

  const subscribeNewsletter = useCallback(async (email: string, source = 'sidebar') => {
    const cleanEmail = email.trim().toLowerCase();
    const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await setDoc(doc(db, 'newsletter_subscribers', id), {
        email: cleanEmail,
        source,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `newsletter_subscribers/${id}`);
    }
  }, []);

  // Dynamically translate any custom/newly-published articles not in static translations
  useEffect(() => {
    if (language === 'pt-BR') return;
    let cancelled = false;
    const missing = articles.filter(
      (a) =>
        a.status === 'published' &&
        !STATIC_ARTICLE_TRANSLATIONS[a.id]?.[language] &&
        !dynamicTranslations[`${a.id}:${language}`]
    );
    if (missing.length === 0) return;

    const translateBatch = async () => {
      for (const art of missing.slice(0, 6)) {
        if (cancelled) break;
        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              articleId: art.id,
              targetLang: language,
              title: art.title,
              subtitle: art.subtitle,
              excerpt: art.excerpt,
              content: art.content,
              coverCaption: art.coverCaption || '',
            }),
          });
          if (!res.ok) continue;
          const data = (await res.json()) as ArticleLocalizedFields;
          if (cancelled || !data?.title) continue;
          const key = `${art.id}:${language}`;
          setDynamicTranslations((prev) => {
            const next = { ...prev, [key]: data };
            try {
              localStorage.setItem('cm-dynamic-i18n-v1', JSON.stringify(next));
            } catch {
              // Ignore quota errors
            }
            return next;
          });
        } catch {
          // Graceful fallback to source text
        }
      }
    };

    translateBatch();
    return () => {
      cancelled = true;
    };
  }, [articles, dynamicTranslations, language]);

  const t = useMemo(() => UI_TRANSLATIONS[language], [language]);

  const localizedArticles = useMemo(
    () =>
      articles.map((art) =>
        applyStaticArticleTranslation(art, language, dynamicTranslations)
      ),
    [articles, dynamicTranslations, language]
  );

  const publishedArticles = useMemo(
    () => localizedArticles.filter((a) => a.status === 'published'),
    [localizedArticles]
  );

  const localizedCategories = useMemo(
    () => categories.map((cat) => translateCategory(cat, language)),
    [categories, language]
  );

  const localizedAuthors = useMemo(
    () => authors.map((aut) => translateAuthor(aut, language)),
    [authors, language]
  );

  const localizedSettings = useMemo(
    () => translateSettings(settings, language),
    [settings, language]
  );

  const value = useMemo<PortalContextValue>(
    () => ({
      theme,
      toggleTheme,
      language,
      setLanguage,
      t,
      articles: localizedArticles,
      publishedArticles,
      categories: localizedCategories,
      authors: localizedAuthors,
      settings: localizedSettings,
      rawArticles: articles,
      rawCategories: categories,
      rawAuthors: authors,
      rawSettings: settings,
      loading,
      firestoreSeeded,
      firebaseUser,
      authReady,
      serverAdminToken,
      serverAdminEmail,
      isAdminAuthenticated,
      searchOpen,
      setSearchOpen,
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
      subscribeNewsletter,
      seedFirestoreFromInitialData,
      refreshServerCms,
    }),
    [
      theme,
      toggleTheme,
      language,
      setLanguage,
      t,
      localizedArticles,
      publishedArticles,
      localizedCategories,
      localizedAuthors,
      localizedSettings,
      articles,
      categories,
      authors,
      settings,
      loading,
      firestoreSeeded,
      firebaseUser,
      authReady,
      serverAdminToken,
      serverAdminEmail,
      isAdminAuthenticated,
      searchOpen,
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
      subscribeNewsletter,
      seedFirestoreFromInitialData,
      refreshServerCms,
    ]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}

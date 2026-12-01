export type LanguageCode = 'pt-BR' | 'it' | 'en' | 'fr';

export type ArticleStatus = 'draft' | 'published' | 'archived';

export interface Article {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  coverCaption?: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  authorId: string;
  authorName: string;
  authorRole?: string;
  status: ArticleStatus;
  featured: boolean;
  isBreaking: boolean;
  readingTime: number;
  views: number;
  publishedAt: string;
  facebookPostId?: string;
  instagramMediaId?: string;
  socialSyncedAt?: string;
  createdByUid?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  beat?: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  tagline: string;
  editionLabel: string;
  breakingTickerEnabled: boolean;
  newsletterEnabled: boolean;
  footerAbout: string;
  contactEmail: string;
  facebookUrl?: string;
  instagramUrl?: string;
  whatsappUrl?: string;
}

export interface SocialPlatformStatus {
  platform: 'facebook' | 'instagram';
  connected: boolean;
  accountId?: string;
  accountName?: string;
  username?: string;
  profilePictureUrl?: string;
  linkedPageName?: string;
  connectedAt?: string;
}

export interface SocialStatusResponse {
  facebook: SocialPlatformStatus;
  instagram: SocialPlatformStatus;
}

export interface SocialFeedItem {
  id: string;
  platform: 'facebook' | 'instagram';
  accountName: string;
  caption: string;
  imageUrl?: string;
  permalink: string;
  createdAt: string;
}

export interface ArticleComment {
  id: string;
  articleId: string;
  parentId: string;
  authorName: string;
  content: string;
  likes: number;
  dislikes: number;
  createdAt: string;
  updatedAt: string;
}


import type { LanguageCode } from '../types/portal.ts';

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180) || 'artigo';
}

export function estimateReadingTime(content: string): number {
  const plain = content.replace(/<[^>]+>/g, ' ').trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  return Math.max(1, Math.min(120, Math.ceil(words / 210)));
}

const MONTHS_BY_LANG: Record<LanguageCode, string[]> = {
  'pt-BR': ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  it: ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
};

const MASTHEAD_DATE_BY_LANG: Record<LanguageCode, string> = {
  'pt-BR': 'Terça-feira, 01 Dez 2026',
  it: 'Martedì, 01 Dic 2026',
  en: 'Tuesday, Dec 01, 2026',
  fr: 'Mardi 01 Déc 2026',
};

export function formatMastheadDate(lang: LanguageCode = 'pt-BR'): string {
  return MASTHEAD_DATE_BY_LANG[lang] || MASTHEAD_DATE_BY_LANG['pt-BR'];
}

export function formatEditorialDate(
  iso: string,
  lang: LanguageCode = 'pt-BR',
  includeTime = false
): string {
  const date = new Date(iso);
  const months = MONTHS_BY_LANG[lang] || MONTHS_BY_LANG['pt-BR'];
  if (Number.isNaN(date.getTime())) {
    return `01 ${months[11]} 2026`;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const datePart = lang === 'en' ? `${month} ${day}, ${year}` : `${day} ${month} ${year}`;
  if (!includeTime) {
    return datePart;
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${datePart} · ${hh}:${mm}`;
}

export function formatPortugueseDate(iso: string, includeTime = false): string {
  return formatEditorialDate(iso, 'pt-BR', includeTime);
}

export function sanitizeHref(url: string): string | null {
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function sanitizeImageUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

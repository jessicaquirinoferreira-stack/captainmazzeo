import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Send, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { sanitizeHref } from '../utils/formatters.ts';

const ASSISTANT_ICON_URL =
  'https://i.postimg.cc/Xqf3cy8K/Observador-sob-o-ceu-tempestuoso.png';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  showSocialCard?: boolean;
}

interface PublicSocialInfo {
  facebook?: { connected?: boolean; accountName?: string; url?: string };
  instagram?: { connected?: boolean; accountName?: string; username?: string; url?: string };
}

export const VirtualAssistant: React.FC = () => {
  const { publishedArticles, categories, settings, language, t } = usePortal();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [publicSocial, setPublicSocial] = useState<PublicSocialInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: t.assistant.welcomeMessage,
      showSocialCard: true,
    },
  ]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: t.assistant.welcomeMessage } : m))
    );
  }, [t.assistant.welcomeMessage]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/social/public')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setPublicSocial(data);
      })
      .catch(() => {
        // Ignore network errors
      });
  }, []);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  const socialLinks = useMemo(() => {
    const igFromSettings = settings.instagramUrl ? sanitizeHref(settings.instagramUrl) : null;
    const igFromMeta = publicSocial?.instagram?.url ? sanitizeHref(publicSocial.instagram.url) : null;
    const instagramUrl =
      igFromSettings && igFromSettings !== 'https://instagram.com' && igFromSettings !== 'https://instagram.com/'
        ? igFromSettings
        : igFromMeta || igFromSettings || 'https://instagram.com';

    const fbFromSettings = settings.facebookUrl ? sanitizeHref(settings.facebookUrl) : null;
    const fbFromMeta = publicSocial?.facebook?.url ? sanitizeHref(publicSocial.facebook.url) : null;
    const facebookUrl =
      fbFromSettings && fbFromSettings !== 'https://facebook.com' && fbFromSettings !== 'https://facebook.com/'
        ? fbFromSettings
        : fbFromMeta || fbFromSettings || 'https://facebook.com';

    const whatsappUrl =
      (settings.whatsappUrl ? sanitizeHref(settings.whatsappUrl) : null) ||
      'https://wa.me/?text=Acompanhe%20as%20not%C3%ADcias%20do%20portal%20Capitan%20Mazzeo';

    return {
      instagramUrl,
      instagramLabel: publicSocial?.instagram?.username
        ? `@${publicSocial.instagram.username}`
        : t.assistant.instagramLabel,
      whatsappUrl,
      whatsappLabel: t.assistant.whatsappLabel,
      facebookUrl,
      facebookLabel: publicSocial?.facebook?.accountName || t.assistant.facebookLabel,
    };
  }, [publicSocial, settings, t.assistant]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setError('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
          siteContext: {
            articles: publishedArticles.slice(0, 12).map((a) => ({
              title: a.title,
              slug: a.slug,
              categoryName: a.categoryName,
              excerpt: a.excerpt,
              authorName: a.authorName,
            })),
            categories: categories.map((c) => ({ name: c.name, slug: c.slug })),
            settings: {
              siteName: settings.siteName,
              tagline: settings.tagline,
              contactEmail: settings.contactEmail,
              facebookUrl: socialLinks.facebookUrl,
              instagramUrl: socialLinks.instagramUrl,
              whatsappUrl: socialLinks.whatsappUrl,
            },
          },
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || t.assistant.errorFallback);
      }

      const mentionsSocial =
        /instagram|whatsapp|facebook|rede|redes|canal|seguir|contato|social|réseau|réseaux|canali|follow|channel|contact/i.test(
          `${trimmed} ${data.reply}`
        );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          showSocialCard: mentionsSocial,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.assistant.errorFallback);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Open Assistant Panel */}
      {open && (
        <section
          aria-label={t.assistant.panelAria}
          className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-4 sm:bottom-24 sm:w-[390px] z-50 border border-[#0E0E0E] dark:border-[#2C3038] bg-[#F8F7F4] dark:bg-[#111317] shadow-2xl flex flex-col max-h-[66vh] sm:max-h-[74vh]"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={ASSISTANT_ICON_URL}
                alt={t.assistant.headerTitle}
                className="w-10 h-10 rounded-full object-cover border border-[#0E0E0E] dark:border-[#F3F2EE] shrink-0"
              />
              <div className="min-w-0">
                <p className="font-serif text-base font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] leading-tight truncate">
                  {t.assistant.headerTitle}
                </p>
                <p className="text-[11px] text-[#52524E] dark:text-[#A0A3A9] truncate">
                  {t.assistant.headerSubtitlePrefix} {settings.siteName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.assistant.closeAria}
              className="p-1.5 text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Official Social Networks Bar */}
          <div className="px-4 py-2.5 border-b border-[#E2DFD7] dark:border-[#23262B] bg-[#F1EFEA] dark:bg-[#0B0C0E] flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#52524E] dark:text-[#A0A3A9] mr-1">
              {t.assistant.networksLabel}
            </span>
            <a
              href={socialLinks.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#8C1D24] dark:hover:border-[#E05D64] transition-colors"
            >
              <span>Instagram</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={socialLinks.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#25D366] transition-colors"
            >
              <span>WhatsApp</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={socialLinks.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors"
            >
              <span>Facebook</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Messages Stream */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E]'
                      : 'bg-white dark:bg-[#141619] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE]'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.role === 'assistant' && msg.showSocialCard && (
                  <div className="mt-2 w-full max-w-[88%] border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-3 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8C1D24] dark:text-[#E05D64]">
                      {t.assistant.officialChannelsPrefix} {settings.siteName}
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 text-xs">
                      <a
                        href={socialLinks.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-2.5 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors"
                      >
                        <span className="font-medium text-[#0E0E0E] dark:text-[#F3F2EE]">
                          Instagram · {socialLinks.instagramLabel}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#52524E] dark:text-[#A0A3A9]" />
                      </a>
                      <a
                        href={socialLinks.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-2.5 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#25D366] transition-colors"
                      >
                        <span className="font-medium text-[#0E0E0E] dark:text-[#F3F2EE]">
                          WhatsApp · {socialLinks.whatsappLabel}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#52524E] dark:text-[#A0A3A9]" />
                      </a>
                      <a
                        href={socialLinks.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-2.5 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors"
                      >
                        <span className="font-medium text-[#0E0E0E] dark:text-[#F3F2EE]">
                          Facebook · {socialLinks.facebookLabel}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#52524E] dark:text-[#A0A3A9]" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="px-3.5 py-2 text-xs text-[#52524E] dark:text-[#A0A3A9] border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619]">
                  {t.assistant.consulting}
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 border border-[#8C1D24]/40 bg-[#8C1D24]/10 text-xs text-[#8C1D24] dark:text-[#F87171]">
                {error}
              </div>
            )}

            {/* Quick Suggestion Prompts when conversation is fresh */}
            {messages.length <= 2 && !sending && (
              <div className="pt-1 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#52524E] dark:text-[#A0A3A9]">
                  {t.assistant.quickPromptsTitle}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {t.assistant.quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-left px-2.5 py-1.5 text-[11px] border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {publishedArticles.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#52524E] dark:text-[#A0A3A9] mb-1.5">
                      {t.assistant.editionHighlights}
                    </p>
                    <div className="space-y-1">
                      {publishedArticles.slice(0, 2).map((art) => (
                        <Link
                          key={art.id}
                          to={`/artigo/${art.slug}`}
                          onClick={() => setOpen(false)}
                          className="block text-xs font-serif text-[#0E0E0E] dark:text-[#F3F2EE] hover:underline underline-offset-2 truncate"
                        >
                          · {art.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.inputPlaceholder}
              maxLength={1000}
              disabled={sending}
              className="flex-1 px-3 py-2 text-xs bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] placeholder:text-[#8E8D88] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={t.assistant.sendAria}
              className="px-3.5 py-2 bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>
      )}

      {/* Right-Side Floating Assistant Trigger with Perfectly Visible Custom Icon */}
      <div className="fixed bottom-3 right-2 sm:bottom-5 sm:right-3 z-40 pointer-events-none">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? t.assistant.closeBtnLabel : t.assistant.openBtnLabel}
          title={t.assistant.triggerTitle}
          className="pointer-events-auto group relative flex items-center cursor-pointer focus:outline-none"
        >
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity hidden lg:inline-block absolute right-16 whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold tracking-wide bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] shadow-md border border-[#2C3038]/20">
            {open ? t.assistant.closeBtnLabel : t.assistant.openBtnLabel}
          </span>
          <span className="w-11 h-11 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-[#0E0E0E] dark:border-[#F3F2EE] shadow-xl bg-[#0B0C0E] block group-hover:scale-105 active:scale-95 transition-transform">
            <img
              src={ASSISTANT_ICON_URL}
              alt={t.assistant.triggerTitle}
              className="w-full h-full object-cover"
            />
          </span>
        </button>
      </div>
    </>
  );
};

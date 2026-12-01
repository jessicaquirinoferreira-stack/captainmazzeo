import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { CornerDownRight, MessageSquare, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { usePortal } from '../context/PortalContext.tsx';
import { formatEditorialDate } from '../utils/formatters.ts';
import type { ArticleComment } from '../types/portal.ts';

type VoteChoice = 'like' | 'dislike';

const VOTES_STORAGE_KEY = 'cm-comment-votes';
const AUTHOR_NAME_STORAGE_KEY = 'cm-comment-author';

function loadSavedVotes(): Record<string, VoteChoice> {
  try {
    const raw = localStorage.getItem(VOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveVotes(votes: Record<string, VoteChoice>) {
  try {
    localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votes));
  } catch {
    // Ignore storage quota errors
  }
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'L';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ArticleComments: React.FC<{ articleId: string }> = ({ articleId }) => {
  const { firebaseUser, language, t } = usePortal();
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState(() => {
    try {
      return localStorage.getItem(AUTHOR_NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Inline Reply State
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyAuthorName, setReplyAuthorName] = useState(() => {
    try {
      return localStorage.getItem(AUTHOR_NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [replyContent, setReplyContent] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState('');

  // Local vote tracking & pending locks
  const [userVotes, setUserVotes] = useState<Record<string, VoteChoice>>(loadSavedVotes);
  const [votingId, setVotingId] = useState<string | null>(null);

  const isFirebaseAdmin = Boolean(
    firebaseUser?.emailVerified &&
      (firebaseUser.email === 'jonasweb2rj@gmail.com' ||
        firebaseUser.email === 'admin@x.com')
  );

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'comments'), where('articleId', '==', articleId));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: ArticleComment[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            articleId: String(data.articleId || articleId),
            parentId: String(data.parentId || ''),
            authorName: String(data.authorName || t.comments.readerFallback),
            content: String(data.content || ''),
            likes: typeof data.likes === 'number' ? data.likes : 0,
            dislikes: typeof data.dislikes === 'number' ? data.dislikes : 0,
            createdAt: toIsoString(data.createdAt),
            updatedAt: toIsoString(data.updatedAt),
          };
        });
        setComments(list);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'comments');
      }
    );
    return () => unsub();
  }, [articleId, t.comments.readerFallback]);

  const { topLevelComments, repliesByParent } = useMemo(() => {
    const parents: ArticleComment[] = [];
    const repliesMap: Record<string, ArticleComment[]> = {};

    for (const c of comments) {
      if (!c.parentId) {
        parents.push(c);
      } else {
        if (!repliesMap[c.parentId]) repliesMap[c.parentId] = [];
        repliesMap[c.parentId].push(c);
      }
    }

    parents.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    for (const pid of Object.keys(repliesMap)) {
      repliesMap[pid].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }

    return { topLevelComments: parents, repliesByParent: repliesMap };
  }, [comments]);

  const submitComment = async (
    nameRaw: string,
    textRaw: string,
    parentId = ''
  ): Promise<void> => {
    const cleanName = nameRaw.trim().slice(0, 80);
    const cleanText = textRaw.trim().slice(0, 1500);
    const commentId = `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      await setDoc(doc(db, 'comments', commentId), {
        articleId,
        parentId,
        authorName: cleanName,
        content: cleanText,
        likes: 0,
        dislikes: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        localStorage.setItem(AUTHOR_NAME_STORAGE_KEY, cleanName);
      } catch {
        // Ignore storage error
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `comments/${commentId}`);
    }
  };

  const handleMainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (authorName.trim().length < 2) {
      setFormError(t.comments.errName);
      return;
    }
    if (content.trim().length < 2) {
      setFormError(t.comments.errContent);
      return;
    }
    setSubmitting(true);
    try {
      await submitComment(authorName, content, '');
      setContent('');
      setReplyAuthorName(authorName.trim());
    } catch {
      setFormError(t.comments.errSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    setReplyError('');
    if (replyAuthorName.trim().length < 2) {
      setReplyError(t.comments.errReplyName);
      return;
    }
    if (replyContent.trim().length < 2) {
      setReplyError(t.comments.errReplyContent);
      return;
    }
    setReplySubmitting(true);
    try {
      await submitComment(replyAuthorName, replyContent, parentId);
      setReplyContent('');
      setReplyingToId(null);
      setAuthorName(replyAuthorName.trim());
    } catch {
      setReplyError(t.comments.errReplySubmit);
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleVote = async (comment: ArticleComment, choice: VoteChoice) => {
    if (votingId === comment.id) return;
    const currentVote = userVotes[comment.id];

    let nextLikes = comment.likes;
    let nextDislikes = comment.dislikes;
    const nextVotes = { ...userVotes };

    if (currentVote === choice) {
      // Toggle off
      if (choice === 'like') nextLikes = Math.max(0, comment.likes - 1);
      else nextDislikes = Math.max(0, comment.dislikes - 1);
      delete nextVotes[comment.id];
    } else if (currentVote === 'like' && choice === 'dislike') {
      nextLikes = Math.max(0, comment.likes - 1);
      nextDislikes = comment.dislikes + 1;
      nextVotes[comment.id] = 'dislike';
    } else if (currentVote === 'dislike' && choice === 'like') {
      nextDislikes = Math.max(0, comment.dislikes - 1);
      nextLikes = comment.likes + 1;
      nextVotes[comment.id] = 'like';
    } else {
      if (choice === 'like') nextLikes = comment.likes + 1;
      else nextDislikes = comment.dislikes + 1;
      nextVotes[comment.id] = choice;
    }

    setVotingId(comment.id);
    setUserVotes(nextVotes);
    saveVotes(nextVotes);

    try {
      await updateDoc(doc(db, 'comments', comment.id), {
        likes: nextLikes,
        dislikes: nextDislikes,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      // Revert local vote on failure
      setUserVotes(userVotes);
      saveVotes(userVotes);
      handleFirestoreError(error, OperationType.UPDATE, `comments/${comment.id}`);
    } finally {
      setVotingId(null);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `comments/${commentId}`);
    }
  };

  const renderCommentCard = (comment: ArticleComment, isReply = false) => {
    const currentVote = userVotes[comment.id];
    const replies = repliesByParent[comment.id] || [];

    return (
      <div
        key={comment.id}
        className={
          isReply
            ? 'pt-4 mt-4 border-t border-[#E2DFD7] dark:border-[#23262B]'
            : 'py-6 border-b border-[#E2DFD7] dark:border-[#23262B] last:border-b-0'
        }
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`${
              isReply ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-xs'
            } bg-[#EAE7DF] dark:bg-[#1B1E23] border border-[#E2DFD7] dark:border-[#2C3038] text-[#0E0E0E] dark:text-[#F3F2EE] flex items-center justify-center font-serif font-semibold shrink-0`}
          >
            {getInitials(comment.authorName)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
              <p className="text-sm font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                {comment.authorName}
              </p>
              <span className="font-mono text-[11px] text-[#52524E] dark:text-[#A0A3A9] tabular-nums">
                {formatEditorialDate(comment.createdAt, language, true)}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#232321] dark:text-[#D9D7D0] whitespace-pre-line mb-3">
              {comment.content}
            </p>

            {/* Like / Dislike / Reply Actions */}
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                disabled={votingId === comment.id}
                onClick={() => handleVote(comment, 'like')}
                aria-pressed={currentVote === 'like'}
                className={`inline-flex items-center gap-1.5 py-1 transition-colors cursor-pointer ${
                  currentVote === 'like'
                    ? 'font-semibold text-[#8C1D24] dark:text-[#E05D64]'
                    : 'text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.comments.like}</span>
                <span className="font-mono tabular-nums">({comment.likes})</span>
              </button>

              <button
                type="button"
                disabled={votingId === comment.id}
                onClick={() => handleVote(comment, 'dislike')}
                aria-pressed={currentVote === 'dislike'}
                className={`inline-flex items-center gap-1.5 py-1 transition-colors cursor-pointer ${
                  currentVote === 'dislike'
                    ? 'font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]'
                    : 'text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]'
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.comments.dislike}</span>
                <span className="font-mono tabular-nums">({comment.dislikes})</span>
              </button>

              {!isReply && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyingToId(replyingToId === comment.id ? null : comment.id);
                    setReplyError('');
                  }}
                  className="inline-flex items-center gap-1.5 py-1 text-[#52524E] dark:text-[#A0A3A9] hover:text-[#8C1D24] dark:hover:text-[#E05D64] transition-colors cursor-pointer"
                >
                  <CornerDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.comments.reply}</span>
                </button>
              )}

              {isFirebaseAdmin && (
                <button
                  type="button"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="inline-flex items-center gap-1 py-1 text-[#8C1D24] dark:text-[#F87171] hover:underline cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.comments.deleteBtn}</span>
                </button>
              )}
            </div>

            {/* Inline Reply Composer */}
            {!isReply && replyingToId === comment.id && (
              <form
                onSubmit={(e) => handleReplySubmit(e, comment.id)}
                className="mt-4 p-4 border border-[#E2DFD7] dark:border-[#23262B] bg-[#F1EFEA]/60 dark:bg-[#141619] space-y-3"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C1D24] dark:text-[#E05D64]">
                  {t.comments.replyingTo} {comment.authorName}
                </p>
                <input
                  type="text"
                  value={replyAuthorName}
                  onChange={(e) => setReplyAuthorName(e.target.value)}
                  placeholder={t.comments.fullNamePlaceholder}
                  maxLength={80}
                  required
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
                />
                <textarea
                  rows={3}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder={t.comments.replyPlaceholder}
                  maxLength={1500}
                  required
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
                />
                {replyError && (
                  <p className="text-xs text-[#8C1D24] dark:text-[#F87171]">{replyError}</p>
                )}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyingToId(null)}
                    className="px-3.5 py-2 text-xs border border-[#E2DFD7] dark:border-[#23262B] text-[#52524E] dark:text-[#A0A3A9] cursor-pointer"
                  >
                    {t.comments.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={replySubmitting}
                    className="px-4 py-2 text-xs font-semibold bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 cursor-pointer disabled:opacity-60"
                  >
                    {replySubmitting ? t.comments.sending : t.comments.sendReply}
                  </button>
                </div>
              </form>
            )}

            {/* Nested Replies */}
            {!isReply && replies.length > 0 && (
              <div className="pl-4 sm:pl-7 mt-3">
                {replies.map((reply) => renderCommentCard(reply, true))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="article-comments-heading"
      className="mt-14 pt-10 border-t border-[#0E0E0E] dark:border-[#2C3038]"
    >
      <div className="flex items-baseline justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <MessageSquare
            className="w-4 h-4 text-[#8C1D24] dark:text-[#E05D64]"
            aria-hidden="true"
          />
          <h2
            id="article-comments-heading"
            className="font-serif text-2xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]"
          >
            {t.comments.heading}
          </h2>
        </div>
        <span className="font-mono text-xs text-[#52524E] dark:text-[#A0A3A9] tabular-nums">
          {comments.length}{' '}
          {comments.length === 1
            ? t.comments.participationSingular
            : t.comments.participationPlural}
        </span>
      </div>

      {/* Main Comment Composer */}
      <form
        onSubmit={handleMainSubmit}
        className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-6 mb-8 space-y-4"
        noValidate
      >
        <div>
          <label
            htmlFor="comment-author-name"
            className="block text-xs font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-1.5"
          >
            {t.comments.fullNameLabel}
          </label>
          <input
            id="comment-author-name"
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder={t.comments.fullNamePlaceholder}
            maxLength={80}
            required
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] placeholder:text-[#8E8D88] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="comment-body"
              className="block text-xs font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]"
            >
              {t.comments.commentLabel}
            </label>
            <span className="font-mono text-[11px] text-[#52524E] dark:text-[#A0A3A9] tabular-nums">
              {content.length}/1500
            </span>
          </div>
          <textarea
            id="comment-body"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.comments.commentPlaceholder}
            maxLength={1500}
            required
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] placeholder:text-[#8E8D88] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
          />
        </div>

        {formError && (
          <p className="text-xs text-[#8C1D24] dark:text-[#F87171]">{formError}</p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-[#52524E] dark:text-[#A0A3A9]">
            {t.comments.publicNotice}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-xs font-semibold tracking-wide bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            {submitting ? t.comments.publishing : t.comments.publishButton}
          </button>
        </div>
      </form>

      {/* Comments List */}
      {loading ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-28 border border-[#E2DFD7] dark:border-[#23262B] bg-[#F1EFEA]/60 dark:bg-[#141619] animate-pulse"
            />
          ))}
        </div>
      ) : topLevelComments.length === 0 ? (
        <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-8 text-center">
          <p className="font-serif text-lg text-[#0E0E0E] dark:text-[#F3F2EE] mb-1">
            {t.comments.emptyTitle}
          </p>
          <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
            {t.comments.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] px-6">
          {topLevelComments.map((comment) => renderCommentCard(comment, false))}
        </div>
      )}
    </section>
  );
};

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Heart, MessageCircle, Share2, Trash2, Edit2, ArrowLeft, X } from 'lucide-react';
import { toast } from 'sonner';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Skeleton } from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import ClipReveal from '../components/motion/ClipReveal';
import GenieDock from '../components/motion/GenieDock';
import HoldToConfirmButton from '../components/motion/HoldToConfirmButton';
import ProgressMorphButton from '../components/motion/ProgressMorphButton';
import ParticleDisintegrate from '../components/motion/ParticleDisintegrate';
import { getOptimizedImageUrl } from '../utils/image';

const getUserId = (currentUser) => currentUser?._id || currentUser?.id;

const getLikesCount = (postData) => {
  if (typeof postData?.likesCount === 'number') return postData.likesCount;
  if (Array.isArray(postData?.likes)) return postData.likes.length;
  return 0;
};

const hasUserLikedPost = (postData, currentUser) => {
  if (typeof postData?.userLiked === 'boolean') return postData.userLiked;
  if (typeof postData?.isLiked === 'boolean') return postData.isLiked;

  const userId = getUserId(currentUser);
  if (!userId || !Array.isArray(postData?.likes)) return false;

  return postData.likes.some((likeEntry) => {
    if (!likeEntry) return false;
    if (typeof likeEntry === 'string') return likeEntry === userId;
    return likeEntry._id === userId || likeEntry.id === userId;
  });
};

const htmlToPlainText = (html = '') =>
  html
    .replace(/<\/p>\s*<p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');

const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const formatRichContent = (html = '') => {
  if (!html) return '';
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (match) => {
    return `<div class="prose-table-wrap">${match}</div>`;
  });
};

const PostReader = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', content: '', tags: '' });
  const [disintegratingPost, setDisintegratingPost] = useState(false);
  const [disintegratingCommentId, setDisintegratingCommentId] = useState(null);
  const [zoomedImage, setZoomedImage] = useState(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await api.get(`/get/post/${slug}`);
        setPost(response.data.post);
        setLikesCount(getLikesCount(response.data.post));
        setIsLiked(hasUserLikedPost(response.data.post, user));
      } catch (err) {
        console.warn('Failed to fetch post', err);
        setPost(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
    window.scrollTo(0, 0);
  }, [slug, user]);

  const handleLike = async () => {
    if (!user) return toast.error('Please sign in to like this story');

    const prevLiked = isLiked;
    setIsLiked(!prevLiked);
    setLikesCount((prev) => (prevLiked ? prev - 1 : prev + 1));

    try {
      await api.patch(`/interaction/toggleLike/${post._id}`);
    } catch {
      setIsLiked(prevLiked);
      setLikesCount((prev) => (prevLiked ? prev + 1 : prev - 1));
      toast.error('Could not update like');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please sign in to comment');
    if (!commentText.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await api.patch(`/interaction/${post._id}/addComment`, {
        message: commentText.trim(),
      });
      if (response.status === 200) {
        if (response.data.comments) {
          setPost((prev) => ({ ...prev, comments: response.data.comments }));
        } else {
          const postRes = await api.get(`/get/post/${slug}`);
          setPost(postRes.data.post);
        }
        setCommentText('');
        toast.success('Response published!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const executeDeletePost = async () => {
    try {
      if (user?.role === 'admin' || user?.role === 'owner') {
        await api.delete(`/admin/post/${post._id}`);
      } else {
        await api.delete(`/create/post/${post._id}`);
      }
      toast.success('Post deleted');
      navigate('/');
    } catch (err) {
      setDisintegratingPost(false);
      toast.error(err.response?.data?.message || 'Failed to delete post');
    }
  };

  const handleEditPost = () => {
    setEditForm({
      title: post.title || '',
      content: htmlToPlainText(post.content || ''),
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
    });
    setIsEditingPost(true);
  };

  const handleSavePostEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.content.trim()) {
      toast.error('Title and content are required.');
      return;
    }
    setIsSavingEdit(true);
    try {
      const payload = {
        title: editForm.title.trim(),
        content: `<p>${escapeHtml(editForm.content).replace(/\n/g, '</p><p>')}</p>`,
        tags: editForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      const res = await api.put(`/create/post/${post._id}`, payload);
      const updated = res.data?.post;
      toast.success('Story updated!');
      setIsEditingPost(false);
      if (updated?.slug && updated.slug !== slug) {
        navigate(`/post/${updated.slug}`, { replace: true });
      } else if (updated) {
        setPost((prev) => ({
          ...prev,
          title: updated.title,
          content: updated.content,
          tags: updated.tags,
        }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update story');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const executeDeleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/interaction/${post._id}/deleteComment/${commentId}`);
      if (res.status === 200) {
        if (res.data.comments) {
          setPost((prev) => ({ ...prev, comments: res.data.comments }));
        } else {
          const postRes = await api.get(`/get/post/${slug}`);
          setPost(postRes.data.post);
        }
        toast.success('Comment deleted');
      }
    } catch {
      toast.error('Failed to delete comment');
    } finally {
      setDisintegratingCommentId(null);
    }
  };

  const handleEditComment = async (commentId, oldText) => {
    const newText = window.prompt('Edit your response:', oldText);
    if (!newText || !newText.trim() || newText === oldText) return;
    try {
      const res = await api.patch(`/interaction/${post._id}/editComment/${commentId}`, {
        text: newText.trim(),
      });
      if (res.status === 200) {
        if (res.data.comments) {
          setPost((prev) => ({ ...prev, comments: res.data.comments }));
        } else {
          const postRes = await api.get(`/get/post/${slug}`);
          setPost(postRes.data.post);
        }
        toast.success('Comment updated');
      }
    } catch {
      toast.error('Failed to edit comment');
    }
  };

  useEffect(() => {
    if (!zoomedImage) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setZoomedImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedImage]);

  const handleProseClick = (e) => {
    const target = e.target;
    if (target?.tagName === 'IMG') {
      const parentLink = target.closest('a');
      if (parentLink && parentLink.getAttribute('href') && !parentLink.getAttribute('href').match(/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i)) {
        return;
      }
      e.preventDefault();
      setZoomedImage({ src: target.src, alt: target.alt || post?.title || 'Article image' });
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Story link copied to clipboard!');
    } catch {
      toast.error('Could not copy link');
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Skeleton height="3rem" width="80%" className="mb-4" />
        <Skeleton height="1.25rem" width="40%" className="mb-8" />
        <Skeleton height="380px" className="mb-8" borderRadius="1.5rem" />
        <Skeleton height="1rem" className="mb-3" />
        <Skeleton height="1rem" className="mb-3" />
        <Skeleton height="1rem" width="75%" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Story not found</h1>
        <p className="mt-2 text-[var(--text-muted)]">This article may have been moved or is awaiting moderation.</p>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-white">
          <ArrowLeft size={16} /> Back to Stories
        </Link>
      </div>
    );
  }

  const isPostAuthor =
    getUserId(user) === (post.author?._id || post.author?.id) ||
    (user?.username && user.username === post.author?.username);
  const canDeletePost = isPostAuthor || user?.role === 'admin' || user?.role === 'owner';
  const isF1Post = post.tags?.some((t) => /^(f1|formula\s*1|formula-1|motorsport)$/i.test(String(t).trim()));

  return (
    <>
      <motion.div
        style={{ scaleX, transformOrigin: '0%' }}
        className="fixed left-0 right-0 top-0 z-[60] h-1 bg-[var(--accent-primary)]"
      />

      <ParticleDisintegrate disintegrating={disintegratingPost} onComplete={executeDeletePost}>
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pb-28"
        >
          {/* Editorial Header */}
          <header className="mx-auto max-w-3xl px-4 pb-10 pt-12 text-center sm:px-6">
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--text-primary)]">{post.author?.username || 'Author'}</span>
              <span>·</span>
              <span className="font-mono-tech text-xs">{format(new Date(post.createdAt), 'MMMM d, yyyy')}</span>
            </div>

            <ClipReveal direction="up" immediate>
              <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl">
                {post.title}
              </h1>
            </ClipReveal>

            {post.tags?.length > 0 && (
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/tag/${tag}`}
                    className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1 font-mono-tech text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {canDeletePost && (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {isPostAuthor && (
                  <Button type="button" variant="outline" size="sm" onClick={handleEditPost} icon={<Edit2 size={14} />}>
                    Edit Story
                  </Button>
                )}
                <HoldToConfirmButton
                  onConfirm={() => setDisintegratingPost(true)}
                  holdLabel="Hold to delete…"
                >
                  <Trash2 size={14} /> Hold to Delete
                </HoldToConfirmButton>
              </div>
            )}
          </header>

          {/* Cover Image with Clip-Path Reveal */}
          {(post.image || post.coverImage) && (
            <div className="mx-auto mb-12 max-w-4xl px-4 sm:px-6">
              <ClipReveal direction="diagonal" immediate>
                <img
                  src={getOptimizedImageUrl(post.image || post.coverImage, 1200)}
                  alt={post.title}
                  decoding="async"
                  className="max-h-[540px] w-full rounded-3xl border border-[var(--border-hairline)] object-cover shadow-2xl"
                />
              </ClipReveal>
            </div>
          )}

          {/* Prose Content */}
          <div className="mx-auto max-w-[74ch] px-4 sm:px-6">
            {isEditingPost ? (
              <form
                onSubmit={handleSavePostEdit}
                className="surface-card mb-12 flex flex-col gap-4 rounded-3xl p-6 sm:p-8"
              >
                <h2 className="font-display text-2xl font-bold">Edit Story</h2>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Story title"
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 font-display text-xl font-bold focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <input
                  type="text"
                  value={editForm.tags}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, tags: e.target.value }))}
                  placeholder="Tags (comma separated)"
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <textarea
                  rows={10}
                  value={editForm.content}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                  placeholder="Story content"
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 text-base leading-relaxed focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="ghost" onClick={() => setIsEditingPost(false)}>
                    Cancel
                  </Button>
                  <ProgressMorphButton isLoading={isSavingEdit} loadingText="Saving…">
                    Save Changes
                  </ProgressMorphButton>
                </div>
              </form>
            ) : (
              <div
                onClick={handleProseClick}
                className={`editorial-prose ${isF1Post ? 'editorial-prose--f1' : ''}`}
                dangerouslySetInnerHTML={{ __html: formatRichContent(post.content) }}
              />
            )}

            <div className="my-12 h-px bg-[var(--border-hairline)]" />

            {/* Comments Section */}
            <section id="comments">
              <h3 className="mb-6 font-display text-2xl font-bold">
                Responses ({post.comments?.length || 0})
              </h3>

              {user ? (
                <form onSubmit={handleCommentSubmit} className="mb-10">
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share a thoughtful response…"
                    className="mb-3 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <ProgressMorphButton isLoading={isSubmittingComment} loadingText="Posting…">
                      Publish Response
                    </ProgressMorphButton>
                  </div>
                </form>
              ) : (
                <div className="surface-card mb-10 rounded-2xl p-6 text-center">
                  <p className="mb-3 text-sm text-[var(--text-muted)]">Sign in to join the conversation.</p>
                  <Link
                    to="/login"
                    className="inline-flex rounded-full border border-[var(--border-strong)] px-5 py-2 text-xs font-semibold hover:border-[var(--accent-primary)]"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              <div className="flex flex-col gap-4">
                <AnimatePresence>
                  {post.comments
                    ?.slice()
                    .reverse()
                    .map((comment) => {
                      const isCommentAuthor =
                        getUserId(user) === (comment.user?._id || comment.user?.id) ||
                        (user?.username && user.username === comment.user?.username);
                      const isStaff = user?.role === 'admin' || user?.role === 'owner';

                      return (
                        <ParticleDisintegrate
                          key={comment._id}
                          disintegrating={disintegratingCommentId === comment._id}
                          onComplete={() => executeDeleteComment(comment._id)}
                        >
                          <div className="surface-card rounded-2xl p-5">
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono-tech text-xs font-bold text-[var(--accent-primary)]">
                                  {comment.user?.username?.charAt(0).toUpperCase() || '?'}
                                </div>
                                <div>
                                  <div className="text-sm font-semibold">
                                    {comment.user?.username || 'Unknown'}
                                  </div>
                                  <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                                    {comment.createdAt
                                      ? format(new Date(comment.createdAt), 'MMM d, yyyy')
                                      : 'Just now'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {isCommentAuthor && (
                                  <button
                                    type="button"
                                    onClick={() => handleEditComment(comment._id, comment.text)}
                                    title="Edit comment"
                                    className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                )}
                                {(isStaff || isCommentAuthor) && (
                                  <HoldToConfirmButton
                                    durationMs={750}
                                    holdLabel="Deleting…"
                                    onConfirm={() => setDisintegratingCommentId(comment._id)}
                                    className="px-2.5 py-1 text-[11px]"
                                  >
                                    <Trash2 size={12} /> Hold
                                  </HoldToConfirmButton>
                                )}
                              </div>
                            </div>

                            <p className="text-sm leading-relaxed text-[var(--text-primary)]/90">
                              {comment.text}
                            </p>
                          </div>
                        </ParticleDisintegrate>
                      );
                    })}
                </AnimatePresence>
              </div>
            </section>
          </div>
        </motion.article>
      </ParticleDisintegrate>

      {/* Image Lightbox */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImage(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setZoomedImage(null)}
              aria-label="Close image preview"
              className="absolute right-5 top-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X size={20} />
            </button>
            <motion.img
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              src={zoomedImage.src}
              alt={zoomedImage.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[94vw] rounded-2xl bg-[#f4f4f0] object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Genie Scroll Floating Dock */}
      <GenieDock>
        <motion.button
          type="button"
          whileTap={{ scale: 0.82 }}
          onClick={handleLike}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--bg-elevated)]"
          style={{ color: isLiked ? 'var(--status-danger)' : 'var(--text-primary)' }}
        >
          <Heart size={16} fill={isLiked ? 'var(--status-danger)' : 'none'} />
          <span className="font-mono-tech">{likesCount}</span>
        </motion.button>

        <button
          type="button"
          onClick={() => document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
        >
          <MessageCircle size={16} />
          <span className="font-mono-tech">{post.comments?.length || 0}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          title="Copy story link"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <Share2 size={15} />
          <span className="hidden sm:inline">Share</span>
        </button>
      </GenieDock>
    </>
  );
};

export default PostReader;

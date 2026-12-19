import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, RotateCw, ArrowUpRight, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import FlipCard3D from '../motion/FlipCard3D';
import { getOptimizedImageUrl } from '../../utils/image';

const estimateReadMinutes = (html = '') => {
  const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const PostCard = ({ post, index = 0 }) => {
  const { user } = useAuth();
  const title = post.title || 'Untitled';
  const slug = post.slug || post._id || '#';
  const authorName = post.author?.username || 'Unknown Author';
  const plainText = post.content ? post.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
  const snippet = plainText ? `${plainText.slice(0, 130)}${plainText.length > 130 ? '…' : ''}` : 'Read the full story to explore more.';
  const likesCount = post.likesCount ?? post.likes?.length ?? 0;
  const commentsCount = post.commentsCount ?? post.comments?.length ?? 0;
  const createdAt = post.createdAt ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true }) : '';
  const rawImageUrl = post.image || post.coverImage;
  const imageUrl = getOptimizedImageUrl(rawImageUrl, 720);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const firstTag = post.tags?.[0] || null;
  const readMins = estimateReadMinutes(post.content || '');

  const userId = user?._id || user?.id;
  const likedByCurrentUser = typeof post.userLiked === 'boolean'
    ? post.userLiked
    : Array.isArray(post.likes)
    ? post.likes.some((likeEntry) => {
        if (!likeEntry || !userId) return false;
        if (typeof likeEntry === 'string') return likeEntry === userId;
        return likeEntry._id === userId || likeEntry.id === userId;
      })
    : Boolean(post.isLiked);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.06 }}
    >
      <FlipCard3D
        minHeight="430px"
        front={({ toggle }) => (
          <>
            <div className="relative h-52 w-full overflow-hidden bg-[var(--bg-elevated)]">
              <Link to={`/post/${slug}`} className="block h-full w-full">
                {imageUrl && !imgError ? (
                  <div className="relative h-full w-full">
                    {!imgLoaded && (
                      <div className="absolute inset-0 animate-pulse bg-[var(--bg-elevated)]" />
                    )}
                    <motion.img
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.45 }}
                      src={imageUrl}
                      alt={title}
                      decoding="async"
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgError(true)}
                      className={`h-full w-full object-cover transition-opacity duration-300 ${
                        imgLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--accent-soft)] via-transparent to-[var(--bg-elevated)] font-display text-5xl font-bold text-[var(--accent-primary)]">
                    {title.charAt(0)}
                  </div>
                )}
              </Link>

              {firstTag && (
                <Link
                  to={`/tag/${firstTag}`}
                  className="absolute left-3.5 top-3.5 rounded-full bg-black/70 px-3 py-1 font-mono-tech text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-md transition-colors hover:bg-[var(--accent-primary)]"
                >
                  {firstTag}
                </Link>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.85, rotate: 90 }}
                onClick={toggle}
                title="Flip card for summary & tags"
                aria-label="Flip card for details"
                className="absolute right-3.5 top-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-[var(--accent-primary)]"
              >
                <RotateCw size={14} />
              </motion.button>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="mb-2.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--text-primary)]">{authorName}</span>
                <span>·</span>
                <span>{createdAt}</span>
              </div>

              <Link to={`/post/${slug}`} className="group mb-2.5 block">
                <h2 className="line-clamp-2 font-display text-xl font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                  {title}
                </h2>
              </Link>

              <p className="mb-5 line-clamp-2 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
                {snippet}
              </p>

              <div className="mt-auto flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech">
                    <Heart
                      size={15}
                      fill={likedByCurrentUser ? 'var(--status-danger)' : 'none'}
                      color={likedByCurrentUser ? 'var(--status-danger)' : 'currentColor'}
                    />
                    {likesCount}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tech">
                    <MessageCircle size={15} />
                    {commentsCount}
                  </span>
                </div>

                <Link
                  to={`/post/${slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Read <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </>
        )}
        back={({ toggle }) => (
          <div className="flex h-full flex-col justify-between p-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-tech text-xs font-semibold text-[var(--accent-primary)]">
                  <Clock size={12} /> {readMins} min read
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.85, rotate: -90 }}
                  onClick={toggle}
                  title="Flip back"
                  aria-label="Flip back to cover"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <RotateCw size={14} />
                </motion.button>
              </div>

              <h3 className="mb-3 font-display text-xl font-bold leading-snug text-[var(--text-primary)]">
                {title}
              </h3>

              <p className="mb-5 text-sm leading-relaxed text-[var(--text-muted)]">
                {plainText ? `${plainText.slice(0, 220)}${plainText.length > 220 ? '…' : ''}` : 'Open this story to read the complete article and join the discussion.'}
              </p>

              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/tag/${tag}`}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1 font-mono-tech text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
              <span className="text-xs text-[var(--text-muted)]">By {authorName}</span>
              <Link
                to={`/post/${slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105"
              >
                Open Story <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        )}
      />
    </motion.div>
  );
};

export default PostCard;

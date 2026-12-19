import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, MessageCircle, ArrowUpRight } from 'lucide-react';
import { getOptimizedImageUrl } from '../../utils/image';

/**
 * Interactive 3D CSS cylindrical gallery of featured posts ("Cylinder Carousel" + "Object Click Momentum").
 */
const CylinderCarousel = ({ posts = [] }) => {
  const items = posts.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotationDeg, setRotationDeg] = useState(0);
  const dragStartX = useRef(null);

  if (items.length === 0) return null;

  const count = items.length;
  const stepAngle = 360 / count;
  const radius = count <= 2 ? 220 : Math.max(250, Math.round((310 / 2) / Math.tan(Math.PI / count)));

  const rotateBy = (delta) => {
    setRotationDeg((prev) => prev - delta * stepAngle);
    setActiveIndex((prev) => (prev + delta + count) % count);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const diff = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(diff) > 36) {
      rotateBy(diff < 0 ? 1 : -1);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-5xl py-6 select-none">
      <div className="mb-6 flex items-center justify-between px-2">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            Featured Rotation
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Spotlight Stories
          </h2>
        </div>

        {count > 1 && (
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => rotateBy(-1)}
              aria-label="Previous featured story"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <ChevronLeft size={18} />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => rotateBy(1)}
              aria-label="Next featured story"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <ChevronRight size={18} />
            </motion.button>
          </div>
        )}
      </div>

      {/* 3D Cylinder Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative flex h-[390px] w-full cursor-grab items-center justify-center overflow-hidden active:cursor-grabbing"
        style={{ perspective: '1300px' }}
      >
        <motion.div
          animate={{ rotateY: rotationDeg }}
          transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.9 }}
          className="preserve-3d relative h-[340px] w-[290px] sm:w-[330px]"
        >
          {items.map((post, i) => {
            const angle = i * stepAngle;
            const isFront = i === activeIndex;
            const image = getOptimizedImageUrl(post.image || post.coverImage, 640);
            const slug = post.slug || post._id;

            return (
              <div
                key={post._id || i}
                onClick={() => {
                  if (!isFront) {
                    const diff = ((i - activeIndex + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
                    rotateBy(diff);
                  }
                }}
                style={{
                  transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                  opacity: isFront ? 1 : 0.72,
                }}
                className="backface-hidden surface-card absolute inset-0 flex flex-col overflow-hidden rounded-3xl transition-opacity duration-300"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[var(--bg-elevated)]">
                  {image ? (
                    <img
                      src={image}
                      alt={post.title}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--accent-soft)] to-transparent font-display text-4xl font-bold text-[var(--accent-primary)]">
                      {post.title?.charAt(0) || 'M'}
                    </div>
                  )}
                  {post.tags?.[0] && (
                    <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 font-mono-tech text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-md">
                      {post.tags[0]}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-1.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {post.author?.username || 'Author'}
                      </span>
                      <span>·</span>
                      <span>{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                    <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug">
                      {post.title}
                    </h3>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                    <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Heart size={13} /> {post.likesCount ?? 0}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle size={13} /> {post.commentsCount ?? post.comments?.length ?? 0}
                      </span>
                    </div>
                    <Link
                      to={`/post/${slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Read <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Indicator dots */}
      {count > 1 && (
        <div className="mt-2 flex justify-center gap-2">
          {items.map((post, i) => (
            <button
              key={post._id || i}
              type="button"
              aria-label={`Focus slide ${i + 1}`}
              onClick={() => {
                const diff = ((i - activeIndex + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
                rotateBy(diff);
              }}
              className="h-1.5 cursor-pointer rounded-full transition-all duration-300"
              style={{
                width: i === activeIndex ? '28px' : '8px',
                backgroundColor: i === activeIndex ? 'var(--accent-primary)' : 'var(--border-strong)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CylinderCarousel;

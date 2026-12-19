import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import PostCard from '../components/ui/PostCard';
import { SkeletonPostCard } from '../components/ui/Skeleton';
import HyperspaceCanvas from '../components/motion/HyperspaceCanvas';
import FlythroughSection from '../components/motion/FlythroughSection';
import ClipReveal from '../components/motion/ClipReveal';
import CylinderCarousel from '../components/motion/CylinderCarousel';
import { getOptimizedImageUrl } from '../utils/image';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [warpBoost, setWarpBoost] = useState(false);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await api.get('/get/allposts');
        setPosts(response.data.posts || []);
      } catch (err) {
        console.warn('Backend not responding', err);
        setPosts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const featuredPost = posts.length > 0 ? posts[0] : null;
  const standardPosts = posts.length > 1 ? posts.slice(1) : [];
  const featuredSnippet = featuredPost?.content
    ? featuredPost.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    : 'Explore the latest long-form writing and ideas from our community.';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col gap-10 pb-16"
    >
      {/* Hero with Hyperspace Tunnel + 3D Page Flythrough */}
      <FlythroughSection className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <section className="relative flex items-center py-14 sm:py-20">
          <HyperspaceCanvas boost={warpBoost} className="opacity-70" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, transparent 0%, var(--bg-canvas) 78%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
            <ClipReveal direction="down" immediate delay={0.05}>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-4 py-1.5 font-mono-tech text-xs font-medium uppercase tracking-widest text-[var(--accent-secondary)] backdrop-blur-md">
                <Sparkles size={13} className="text-[var(--accent-primary)]" /> Editorial Publishing Studio
              </span>
            </ClipReveal>

            <ClipReveal direction="up" immediate delay={0.14}>
              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
                Stories built with{' '}
                <span className="italic text-[var(--accent-primary)]">depth</span>, clarity, and craft.
              </h1>
            </ClipReveal>

            <ClipReveal direction="up" immediate delay={0.24}>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-xl">
                Discover essays, technical deep dives, and bold perspectives written by independent creators and engineers.
              </p>
            </ClipReveal>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <motion.a
                href="#feed"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onMouseEnter={() => setWarpBoost(true)}
                onMouseLeave={() => setWarpBoost(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-7 py-3.5 text-sm font-bold text-white shadow-xl transition-shadow hover:shadow-[0_18px_40px_-10px_rgba(255,77,41,0.55)]"
              >
                Explore Stories <ArrowRight size={16} />
              </motion.a>
              <Link
                to="/create-post"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-7 py-3.5 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-primary)]"
              >
                <Compass size={16} /> Start Writing
              </Link>
            </div>
          </div>
        </section>
      </FlythroughSection>

      {/* Lead Story + 3D Cylinder Carousel */}
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {isLoading ? (
          <SkeletonPostCard />
        ) : featuredPost ? (
          <div className="flex flex-col gap-10">
            {/* Lead Story Feature Card */}
            <ClipReveal direction="up" immediate>
              <div className="surface-card grid grid-cols-1 items-center gap-8 overflow-hidden rounded-[2rem] p-4 sm:p-6 lg:grid-cols-12">
                {(featuredPost.image || featuredPost.coverImage) && (
                  <Link
                    to={`/post/${featuredPost.slug || featuredPost._id}`}
                    className="group relative block h-72 overflow-hidden rounded-2xl bg-[var(--bg-elevated)] sm:h-96 lg:col-span-7"
                  >
                    <motion.img
                      whileHover={{ scale: 1.04 }}
                      transition={{ duration: 0.5 }}
                      src={getOptimizedImageUrl(featuredPost.image || featuredPost.coverImage, 1100)}
                      alt={featuredPost.title}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                )}

                <div
                  className={`flex flex-col justify-between p-2 sm:p-4 ${
                    featuredPost.image || featuredPost.coverImage ? 'lg:col-span-5' : 'lg:col-span-12'
                  }`}
                >
                  <div>
                    <div className="mb-4 flex flex-wrap items-center gap-2.5">
                      {featuredPost.tags?.[0] && (
                        <Link
                          to={`/tag/${featuredPost.tags[0]}`}
                          className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]"
                        >
                          {featuredPost.tags[0]}
                        </Link>
                      )}
                      <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                        {new Date(featuredPost.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <Link to={`/post/${featuredPost.slug || featuredPost._id}`} className="group block">
                      <h2 className="font-display text-3xl font-bold leading-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)] sm:text-4xl">
                        {featuredPost.title}
                      </h2>
                    </Link>

                    <p className="mt-4 line-clamp-3 text-base leading-relaxed text-[var(--text-muted)]">
                      {featuredSnippet}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono-tech text-sm font-bold text-white">
                        {featuredPost.author?.username?.charAt(0).toUpperCase() || 'A'}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{featuredPost.author?.username || 'Unknown'}</p>
                        <p className="text-xs text-[var(--text-muted)]">Lead Story</p>
                      </div>
                    </div>

                    <Link
                      to={`/post/${featuredPost.slug || featuredPost._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-bold transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      Read <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </ClipReveal>

            {/* 3D Cylinder Carousel */}
            {posts.length > 1 && <CylinderCarousel posts={posts} />}
          </div>
        ) : (
          <div className="surface-card rounded-3xl p-12 text-center text-[var(--text-muted)]">
            No articles published yet. Be the first to share a story!
          </div>
        )}
      </section>

      {/* Latest Articles Grid */}
      <section id="feed" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex items-end justify-between border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              Archive Feed
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Latest Articles</h3>
          </div>
          <Link to="/search" className="text-sm font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)]">
            Browse all →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonPostCard key={i} />)
            : standardPosts.map((post, i) => <PostCard key={post._id} post={post} index={i} />)}
        </div>
      </section>
    </motion.div>
  );
};

export default Home;

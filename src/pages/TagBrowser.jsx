import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Hash, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import PostCard from '../components/ui/PostCard';
import { SkeletonPostCard } from '../components/ui/Skeleton';
import ClipReveal from '../components/motion/ClipReveal';

const TagBrowser = () => {
  const { tag } = useParams();
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchByTag = async () => {
      setIsLoading(true);
      try {
        const response = await api.get(`/get/postByTag/${encodeURIComponent(tag)}`);
        setPosts(response.data.posts || []);
      } catch (err) {
        console.warn('Failed to fetch posts by tag', err);
        setPosts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchByTag();
  }, [tag]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
    >
      <div className="mb-12 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
          <Hash size={30} />
        </div>

        <ClipReveal direction="up" immediate>
          <h1 className="font-display text-4xl font-bold capitalize tracking-tight sm:text-5xl">
            {tag}
          </h1>
        </ClipReveal>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Curated stories tagged under <span className="font-mono-tech text-[var(--text-primary)]">#{tag}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <SkeletonPostCard key={i} />)
        ) : posts.length > 0 ? (
          posts.map((post, index) => <PostCard key={post._id} post={post} index={index} />)
        ) : (
          <div className="surface-card col-span-full rounded-3xl p-12 text-center">
            <p className="text-[var(--text-muted)]">No published articles found for #{tag}.</p>
            <Link
              to="/search"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <ArrowLeft size={14} /> Explore all topics
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TagBrowser;

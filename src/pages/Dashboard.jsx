import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Clock, CheckCircle, FileText, PenSquare, Trash2, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Skeleton, SkeletonPostCard } from '../components/ui/Skeleton';
import TapPillTabs from '../components/motion/TapPillTabs';
import HoldToConfirmButton from '../components/motion/HoldToConfirmButton';
import ParticleDisintegrate from '../components/motion/ParticleDisintegrate';
import ClipReveal from '../components/motion/ClipReveal';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('All');
  const [userPosts, setUserPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchUserPosts = async () => {
      try {
        const response = await api.get('/user/posts');
        setUserPosts(response.data.posts || []);
      } catch (err) {
        console.warn('Failed to fetch user posts', err);
        toast.error(err.response?.data?.message || 'Failed to load your articles.');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchUserPosts();
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleDeletePost = async (postId) => {
    try {
      await api.delete(`/create/post/${postId}`);
      setUserPosts((prev) => prev.filter((p) => p._id !== postId));
      toast.success('Article deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete article');
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 flex items-center gap-4">
          <Skeleton width="72px" height="72px" borderRadius="50%" />
          <div className="space-y-2">
            <Skeleton height="32px" width="240px" />
            <Skeleton height="16px" width="180px" />
          </div>
        </div>
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Skeleton height="110px" borderRadius="1.5rem" />
          <Skeleton height="110px" borderRadius="1.5rem" />
          <Skeleton height="110px" borderRadius="1.5rem" />
        </div>
        <div className="grid grid-cols-1 gap-4">
          <SkeletonPostCard />
        </div>
      </div>
    );
  }

  const approvedPosts = userPosts.filter((p) => p.approvalStatus === 'approved');
  const pendingPosts = userPosts.filter((p) => p.approvalStatus === 'pending');

  const displayedPosts =
    activeTab === 'All'
      ? userPosts
      : activeTab === 'Published'
      ? approvedPosts
      : pendingPosts;

  const tabs = [
    { key: 'All', label: 'All', count: userPosts.length },
    { key: 'Published', label: 'Published', count: approvedPosts.length },
    { key: 'Pending', label: 'Pending', count: pendingPosts.length },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-primary)] font-display text-2xl font-bold text-white shadow-lg">
            {user.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              Writer Workspace
            </p>
            <ClipReveal direction="up" immediate>
              <h1 className="mt-0.5 font-display text-3xl font-bold sm:text-4xl">
                Welcome back, {user.username}
              </h1>
            </ClipReveal>
          </div>
        </div>

        <Link
          to="/create-post"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105"
        >
          <PenSquare size={16} /> Write Article
        </Link>
      </header>

      {/* Metrics */}
      <div className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <motion.div whileHover={{ y: -4 }} className="surface-card flex items-center gap-4 rounded-3xl p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            <FileText size={22} />
          </div>
          <div>
            <div className="font-display text-3xl font-bold">{userPosts.length}</div>
            <div className="text-xs font-medium text-[var(--text-muted)]">Total Articles</div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="surface-card flex items-center gap-4 rounded-3xl p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-[var(--status-success)]">
            <CheckCircle size={22} />
          </div>
          <div>
            <div className="font-display text-3xl font-bold">{approvedPosts.length}</div>
            <div className="text-xs font-medium text-[var(--text-muted)]">Published</div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="surface-card flex items-center gap-4 rounded-3xl p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-[var(--status-warning)]">
            <Clock size={22} />
          </div>
          <div>
            <div className="font-display text-3xl font-bold">{pendingPosts.length}</div>
            <div className="text-xs font-medium text-[var(--text-muted)]">In Review</div>
          </div>
        </motion.div>
      </div>

      {/* Articles List */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <h2 className="font-display text-2xl font-bold">Your Stories</h2>
        <TapPillTabs
          tabs={tabs}
          activeKey={activeTab}
          onChange={setActiveTab}
          layoutId="dashboard-filter-pill"
        />
      </div>

      <div className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout">
          {displayedPosts.length > 0 ? (
            displayedPosts.map((post) => (
              <motion.div
                key={post._id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <ParticleDisintegrate
                  disintegrating={deletingId === post._id}
                  onComplete={() => handleDeletePost(post._id)}
                >
                  <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      {(post.image || post.coverImage) && (
                        <img
                          src={post.image || post.coverImage}
                          alt={post.title}
                          className="h-16 w-24 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold">{post.title}</h3>
                        <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className="rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase"
                        style={{
                          backgroundColor:
                            post.approvalStatus === 'approved'
                              ? 'rgba(34, 197, 94, 0.14)'
                              : 'rgba(234, 179, 8, 0.14)',
                          color:
                            post.approvalStatus === 'approved'
                              ? 'var(--status-success)'
                              : 'var(--status-warning)',
                        }}
                      >
                        {post.approvalStatus}
                      </span>

                      {post.approvalStatus === 'approved' && (
                        <Link
                          to={`/post/${post.slug || post._id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                        >
                          View <ArrowUpRight size={13} />
                        </Link>
                      )}

                      <HoldToConfirmButton
                        durationMs={850}
                        holdLabel="Deleting…"
                        onConfirm={() => setDeletingId(post._id)}
                      >
                        <Trash2 size={13} /> Hold to Delete
                      </HoldToConfirmButton>
                    </div>
                  </div>
                </ParticleDisintegrate>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="surface-card rounded-3xl py-16 text-center text-sm text-[var(--text-muted)]"
            >
              No articles in this category yet.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Dashboard;

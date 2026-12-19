import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Check,
  X,
  AlertCircle,
  Users,
  UserX,
  Crown,
  FileCheck2,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import TapPillTabs from '../components/motion/TapPillTabs';
import HoldToConfirmButton from '../components/motion/HoldToConfirmButton';
import ParticleDisintegrate from '../components/motion/ParticleDisintegrate';
import ClipReveal from '../components/motion/ClipReveal';

const AdminPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('posts');
  const [pendingPosts, setPendingPosts] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    pendingPosts: 0,
    totalComments: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [rejectingId, setRejectingId] = useState(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [postsRes, statsRes] = await Promise.all([
          api.get('/get/pendingAprovalPosts'),
          api.get('/admin/stats'),
        ]);
        setPendingPosts(postsRes.data?.posts || []);
        if (statsRes.data?.stats) setStats(statsRes.data.stats);
      } catch (err) {
        console.warn('Backend error', err);
        setPendingPosts([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'admin' || user?.role === 'owner') {
      fetchAdminData();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const fetchUsers = async () => {
    setIsUsersLoading(true);
    try {
      const res = await api.get('/auth/users');
      setUsersList(res.data?.users || res.data || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setIsUsersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users' && usersList.length === 0) {
      fetchUsers();
    }
  }, [activeTab, usersList.length]);

  const handleApprove = async (id) => {
    try {
      await api.patch(`/admin/approve/${id}`);
      setPendingPosts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Article approved and published!');
      setStats((prev) => ({
        ...prev,
        pendingPosts: Math.max(0, prev.pendingPosts - 1),
      }));
    } catch {
      toast.error('Failed to approve article');
    }
  };

  const executeReject = async (id) => {
    try {
      await api.delete(`/admin/post/${id}`);
      setPendingPosts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Article rejected and removed.');
      setStats((prev) => ({
        ...prev,
        pendingPosts: Math.max(0, prev.pendingPosts - 1),
        totalPosts: Math.max(0, prev.totalPosts - 1),
      }));
    } catch {
      toast.error('Failed to reject article');
    } finally {
      setRejectingId(null);
    }
  };

  const handleMakeAdmin = async (userId) => {
    try {
      await api.patch(`/auth/make-admin/${userId}`);
      setUsersList((prev) => prev.map((u) => (u._id === userId ? { ...u, role: 'admin' } : u)));
      toast.success('User promoted to Admin!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to promote user');
    }
  };

  const handleRemoveAdmin = async (userId) => {
    try {
      await api.patch(`/auth/remove-admin/${userId}`);
      setUsersList((prev) => prev.map((u) => (u._id === userId ? { ...u, role: 'user' } : u)));
      toast.success('Admin access removed.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove admin');
    }
  };

  const handleToggleBan = async (userId, currentStatus) => {
    const isBanned = currentStatus === 'banned';
    try {
      const endpoint = isBanned ? `/admin/user/${userId}/unban` : `/admin/user/${userId}/ban`;
      const response = await api.put(endpoint);
      const updatedUser = response.data.user;
      setUsersList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, status: updatedUser.status } : u))
      );
      toast.success(`User ${isBanned ? 'unbanned' : 'banned'}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  if (!user || (user.role !== 'admin' && user.role !== 'owner')) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <AlertCircle size={48} className="mx-auto mb-4 text-[var(--status-danger)]" />
        <h2 className="font-display text-3xl font-bold">Access Denied</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          You do not have permission to access the moderation console.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-white"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const currentUserId = user?.id || user?._id;
  const adminTabs = [
    { key: 'posts', label: 'Moderation Queue', icon: <FileCheck2 size={14} />, count: pendingPosts.length },
    { key: 'users', label: 'User Management', icon: <Users size={14} />, count: stats.totalUsers },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
            <ShieldCheck
              size={28}
              style={{ color: user.role === 'owner' ? 'var(--accent-secondary)' : 'var(--accent-primary)' }}
            />
          </div>
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
              {user.role === 'owner' ? 'Owner Authority' : 'Moderation Console'}
            </p>
            <ClipReveal direction="up" immediate>
              <h1 className="font-display text-3xl font-bold sm:text-4xl">
                {user.role === 'owner' ? 'Owner Dashboard' : 'Admin Dashboard'}
              </h1>
            </ClipReveal>
          </div>
        </div>

        <TapPillTabs
          tabs={adminTabs}
          activeKey={activeTab}
          onChange={setActiveTab}
          layoutId="admin-tab-pill"
        />
      </header>

      {/* Stats Grid */}
      <div className="mb-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.totalUsers, click: () => setActiveTab('users') },
          { label: 'Total Posts', value: stats.totalPosts },
          {
            label: 'Pending Review',
            value: stats.pendingPosts,
            highlight: stats.pendingPosts > 0,
            click: () => setActiveTab('posts'),
          },
          { label: 'Total Comments', value: stats.totalComments },
        ].map((metric) => (
          <motion.div
            key={metric.label}
            whileHover={{ y: -4 }}
            onClick={metric.click}
            className={`surface-card rounded-3xl p-6 ${metric.click ? 'cursor-pointer' : ''}`}
          >
            <div
              className="font-display text-3xl font-bold sm:text-4xl"
              style={{ color: metric.highlight ? 'var(--status-warning)' : 'var(--text-primary)' }}
            >
              {metric.value}
            </div>
            <div className="mt-1 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {metric.label}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mb-6 flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
        <h2 className="font-display text-2xl font-bold">
          {activeTab === 'posts' ? 'Pending Submissions' : 'Community Directory'}
        </h2>
        {activeTab === 'users' && (
          <Button
            variant="outline"
            size="sm"
            onClick={fetchUsers}
            disabled={isUsersLoading}
            icon={<RefreshCw size={13} className={isUsersLoading ? 'animate-spin' : ''} />}
          >
            Refresh
          </Button>
        )}
      </div>

      {activeTab === 'posts' ? (
        isLoading ? (
          <div className="py-16 text-center text-sm text-[var(--text-muted)]">Loading pending queue…</div>
        ) : pendingPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <AnimatePresence>
              {pendingPosts.map((post) => (
                <motion.div key={post._id} layout exit={{ opacity: 0, scale: 0.92 }}>
                  <ParticleDisintegrate
                    disintegrating={rejectingId === post._id}
                    onComplete={() => executeReject(post._id)}
                  >
                    <div className="surface-card flex h-full flex-col rounded-3xl p-6">
                      <div className="mb-4 flex items-start gap-4 border-b border-[var(--border-hairline)] pb-4">
                        {(post.image || post.coverImage) && (
                          <img
                            src={post.image || post.coverImage}
                            alt={post.title}
                            className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-bold leading-snug">{post.title}</h3>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            By <span className="font-semibold text-[var(--text-primary)]">{post.author?.username || 'Unknown'}</span>
                            {' · '}
                            {new Date(post.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <p className="mb-6 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
                        {(post.content || '').replace(/<[^>]+>/g, '').slice(0, 140) || 'No preview available.'}…
                      </p>

                      <div className="flex items-center gap-3">
                        <HoldToConfirmButton
                          durationMs={900}
                          holdLabel="Rejecting…"
                          onConfirm={() => setRejectingId(post._id)}
                          className="flex-1"
                        >
                          <X size={14} /> Hold to Reject
                        </HoldToConfirmButton>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleApprove(post._id)}
                          className="flex-1"
                          icon={<Check size={14} />}
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  </ParticleDisintegrate>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="surface-card rounded-3xl py-16 text-center">
            <ShieldCheck size={48} className="mx-auto mb-3 text-[var(--status-success)]" />
            <h3 className="font-display text-2xl font-bold">Queue is clear</h3>
            <p className="mt-1 text-sm text-[var(--text-muted)]">No articles are waiting for moderation.</p>
          </div>
        )
      ) : isUsersLoading ? (
        <div className="py-16 text-center text-sm text-[var(--text-muted)]">Loading users…</div>
      ) : usersList.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {usersList.map((usr) => (
            <div
              key={usr._id}
              className="surface-card flex flex-col justify-between rounded-3xl p-5"
              style={{
                borderColor: usr.status === 'banned' ? 'rgba(239, 68, 68, 0.35)' : undefined,
                opacity: usr.status === 'banned' ? 0.78 : 1,
              }}
            >
              <div className="mb-4 flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono-tech text-sm font-bold text-[var(--accent-primary)]">
                  {usr.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <span className="truncate">{usr.username}</span>
                    {usr.role === 'owner' && <Crown size={14} className="shrink-0 text-[var(--accent-secondary)]" />}
                    {usr.role === 'admin' && <Crown size={14} className="shrink-0 text-[var(--accent-primary)]" />}
                  </div>
                  <p className="truncate text-xs text-[var(--text-muted)]">{usr.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {usr.role === 'user' && (
                  <HoldToConfirmButton
                    variant="primary"
                    durationMs={850}
                    holdLabel="Promoting…"
                    onConfirm={() => handleMakeAdmin(usr._id)}
                    className="flex-1"
                  >
                    <Crown size={13} /> Hold: Make Admin
                  </HoldToConfirmButton>
                )}

                {user.role === 'owner' && usr.role === 'admin' && (
                  <HoldToConfirmButton
                    durationMs={850}
                    holdLabel="Demoting…"
                    onConfirm={() => handleRemoveAdmin(usr._id)}
                    className="flex-1"
                  >
                    <UserX size={13} /> Hold: Remove Admin
                  </HoldToConfirmButton>
                )}

                {usr._id !== currentUserId && usr.role !== 'owner' && (
                  <HoldToConfirmButton
                    variant={usr.status === 'banned' ? 'primary' : 'danger'}
                    durationMs={950}
                    holdLabel={usr.status === 'banned' ? 'Unbanning…' : 'Banning…'}
                    onConfirm={() => handleToggleBan(usr._id, usr.status)}
                    className="flex-1"
                  >
                    {usr.status === 'banned' ? (
                      <>
                        <Check size={13} /> Hold: Unban
                      </>
                    ) : (
                      <>
                        <UserX size={13} /> Hold: Ban
                      </>
                    )}
                  </HoldToConfirmButton>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-sm text-[var(--text-muted)]">No users found.</div>
      )}
    </motion.div>
  );
};

export default AdminPanel;

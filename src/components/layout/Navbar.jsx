import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Feather,
  PenSquare,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Sun,
  Moon,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ToggleSquash from '../motion/ToggleSquash';
import OriginMenu from '../motion/OriginMenu';
import OriginSearchModal from '../motion/OriginSearchModal';

const NAV_ITEMS = [
  { key: '/', label: 'Stories' },
  { key: '/search', label: 'Archive' },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setMobileOpen(false);
      setMenuOpen(false);
    }, 0);
    return () => clearTimeout(t);
  }, [location.pathname]);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: isScrolled ? 'var(--bg-glass)' : 'transparent',
        backdropFilter: isScrolled ? 'blur(18px)' : 'none',
        WebkitBackdropFilter: isScrolled ? 'blur(18px)' : 'none',
        borderBottom: isScrolled ? '1px solid var(--border-hairline)' : '1px solid transparent',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white shadow-md">
            <Feather size={18} />
          </span>
          <span>
            Modern<span className="text-[var(--accent-primary)]">Blog</span>
          </span>
        </Link>

        {/* Desktop Nav with Tap Pill Glide */}
        <nav className="hidden items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 p-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.key;
            return (
              <Link
                key={item.key}
                to={item.key}
                className={`relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  active ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="navbar-tap-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <OriginSearchModal />

          <ToggleSquash
            checked={theme === 'light'}
            onChange={toggleTheme}
            label="Toggle color theme"
            leftIcon={<Moon size={13} />}
            rightIcon={<Sun size={13} />}
          />

          {user ? (
            <div className="relative flex items-center gap-2">
              <Link
                to="/create-post"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-105"
              >
                <PenSquare size={14} /> Write
              </Link>

              <button
                ref={triggerRef}
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1 pl-1.5 pr-3 text-sm font-semibold transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono-tech text-xs font-bold text-[var(--accent-primary)]">
                  {user.username?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[90px] truncate">{user.username}</span>
                <ChevronDown size={14} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </button>

              <OriginMenu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                origin="top-right"
                containerRef={triggerRef}
              >
                <div className="border-b border-[var(--border-hairline)] px-3 py-2">
                  <p className="truncate text-sm font-bold text-[var(--text-primary)]">{user.username}</p>
                  <p className="truncate font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                    {user.role || 'user'}
                  </p>
                </div>

                <div className="mt-1 flex flex-col gap-0.5">
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <LayoutDashboard size={15} className="text-[var(--accent-primary)]" /> Dashboard
                  </Link>

                  {(user.role === 'admin' || user.role === 'owner') && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
                    >
                      <ShieldCheck size={15} className="text-[var(--accent-secondary)]" />
                      {user.role === 'owner' ? 'Owner Console' : 'Admin Console'}
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[var(--status-danger)] transition-colors hover:bg-red-500/10"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </OriginMenu>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-white shadow-md transition-transform hover:scale-105"
              >
                Start Writing
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <OriginSearchModal layoutId="mobile-origin-search" />
          <ToggleSquash
            checked={theme === 'light'}
            onChange={toggleTheme}
            label="Toggle color theme"
            leftIcon={<Moon size={13} />}
            rightIcon={<Sun size={13} />}
          />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Origin-Aware Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0.85 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.85 }}
            style={{ transformOrigin: 'top center' }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="glass-surface border-x-0 border-t px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-2">
              <Link to="/" className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[var(--bg-elevated)]">
                Stories
              </Link>
              <Link to="/search" className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[var(--bg-elevated)]">
                Archive & Search
              </Link>
              <div className="my-1 h-px bg-[var(--border-hairline)]" />
              {user ? (
                <>
                  <Link to="/create-post" className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--accent-primary)]">
                    Write a Story
                  </Link>
                  <Link to="/dashboard" className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[var(--bg-elevated)]">
                    Dashboard
                  </Link>
                  {(user.role === 'admin' || user.role === 'owner') && (
                    <Link to="/admin" className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--accent-secondary)]">
                      {user.role === 'owner' ? 'Owner Console' : 'Admin Console'}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-[var(--status-danger)]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-1">
                  <Link
                    to="/login"
                    className="flex-1 rounded-full border border-[var(--border-strong)] py-2 text-center text-sm font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 rounded-full bg-[var(--accent-primary)] py-2 text-center text-sm font-bold text-white"
                  >
                    Join
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;

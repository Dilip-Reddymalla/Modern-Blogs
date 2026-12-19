import React from 'react';
import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';
import ClipReveal from '../motion/ClipReveal';

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <div>
            <ClipReveal direction="left">
              <div className="mb-3 flex items-center gap-2.5 font-display text-xl font-bold">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
                  <Feather size={16} />
                </span>
                <span>
                  Modern<span className="text-[var(--accent-primary)]">Blog</span>
                </span>
              </div>
            </ClipReveal>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--text-muted)]">
              An editorial publishing space built for sharp writing, tactile reading, and thoughtful conversation.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <h4 className="mb-1 font-mono-tech text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Explore
            </h4>
            <Link to="/" className="text-[var(--text-primary)]/85 transition-colors hover:text-[var(--accent-primary)]">
              Latest Stories
            </Link>
            <Link to="/search" className="text-[var(--text-primary)]/85 transition-colors hover:text-[var(--accent-primary)]">
              Search Archive
            </Link>
            <Link to="/search?type=tag&q=Tech" className="text-[var(--text-primary)]/85 transition-colors hover:text-[var(--accent-primary)]">
              Browse Tags
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <h4 className="mb-1 font-mono-tech text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Studio
            </h4>
            <Link to="/create-post" className="text-[var(--text-primary)]/85 transition-colors hover:text-[var(--accent-primary)]">
              Write an Article
            </Link>
            <Link to="/dashboard" className="text-[var(--text-primary)]/85 transition-colors hover:text-[var(--accent-primary)]">
              Writer Dashboard
            </Link>
            <Link to="/login" className="text-[var(--text-primary)]/85 transition-colors hover:text-[var(--accent-primary)]">
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} ModernBlog. Crafted for writers and readers.</p>
          <p className="font-mono-tech">Press ⌘K anywhere to search</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

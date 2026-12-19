import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Hash } from 'lucide-react';
import api from '../../api/axios';

/**
 * Origin-aware expanding search trigger + command palette modal ("Search Expand").
 */
const OriginSearchModal = ({ layoutId = 'origin-search-pill' }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.get(`/get/search?query=${encodeURIComponent(trimmed)}`);
        setResults((res.data?.posts || []).slice(0, 5));
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 240);

    return () => clearTimeout(timer);
  }, [query, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}&type=title`);
  };

  return (
    <>
      {!open && (
        <motion.button
          type="button"
          layoutId={layoutId}
          onClick={() => setOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <Search size={15} />
          <span className="hidden sm:inline">Search…</span>
          <kbd className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono-tech text-[10px] sm:inline">
            ⌘K
          </kbd>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-md"
          >
            <motion.div
              layoutId={layoutId}
              onClick={(e) => e.stopPropagation()}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="glass-surface w-full max-w-xl overflow-hidden rounded-3xl"
            >
              <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
                <Search size={19} className="shrink-0 text-[var(--accent-primary)]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search stories, topics, or press Enter for all results…"
                  className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  <X size={18} />
                </button>
              </form>

              <div className="max-h-80 overflow-y-auto p-3">
                {isSearching ? (
                  <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">Searching articles…</p>
                ) : query.trim() && results.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    {results.map((post) => (
                      <button
                        key={post._id}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(`/post/${post.slug || post._id}`);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                      >
                        <div className="min-w-0 pr-3">
                          <div className="truncate font-semibold text-[var(--text-primary)]">{post.title}</div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {post.author?.username || 'Author'}
                          </div>
                        </div>
                        <ArrowRight size={15} className="shrink-0 text-[var(--text-muted)]" />
                      </button>
                    ))}
                  </div>
                ) : query.trim() ? (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3 text-sm text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <span>Search full archive for “{query}”</span>
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 p-2">
                    <span className="text-xs font-medium text-[var(--text-muted)]">Quick explore:</span>
                    {['Tech', 'Design', 'AI', 'Engineering'].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(`/tag/${tag}`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                      >
                        <Hash size={11} /> {tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default OriginSearchModal;

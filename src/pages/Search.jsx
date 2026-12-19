import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, Hash, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import PostCard from '../components/ui/PostCard';
import { SkeletonPostCard } from '../components/ui/Skeleton';
import TapPillTabs from '../components/motion/TapPillTabs';
import ClipReveal from '../components/motion/ClipReveal';

const SEARCH_MODES = [
  { key: 'title', label: 'Title & Content', icon: <FileText size={14} /> },
  { key: 'tag', label: 'Tags', icon: <Hash size={14} /> },
];

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentQuery = searchParams.get('q') || '';
  const currentType = searchParams.get('type') || 'title';

  const [searchInput, setSearchInput] = useState(currentQuery);
  const [searchType, setSearchType] = useState(currentType);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      if (!currentQuery.trim()) {
        setResults([]);
        setHasSearched(false);
        return;
      }

      setIsLoading(true);
      setHasSearched(true);
      try {
        let response;
        if (currentType === 'tag') {
          const formattedTagQuery = currentQuery
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .join(',');
          response = await api.get(`/get/postByTag/${encodeURIComponent(formattedTagQuery)}`);
        } else {
          response = await api.get(`/get/search?query=${encodeURIComponent(currentQuery)}`);
        }
        setResults(response.data.posts || []);
      } catch (error) {
        console.error('Search failed:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [currentQuery, currentType]);

  const handleTypeChange = (newType) => {
    setSearchType(newType);
    if (currentQuery.trim()) {
      setSearchParams({ q: currentQuery, type: newType });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput.trim(), type: searchType });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto min-h-[80vh] max-w-6xl px-4 py-14 sm:px-6">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <ClipReveal direction="up" immediate>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Search the <span className="italic text-[var(--accent-primary)]">Archive</span>
          </h1>
        </ClipReveal>
        <p className="mt-3 text-base text-[var(--text-muted)]">
          Find stories by title, full text, or comma-separated topic tags.
        </p>

        <div className="mt-6 flex justify-center">
          <TapPillTabs
            tabs={SEARCH_MODES}
            activeKey={searchType}
            onChange={handleTypeChange}
            layoutId="search-mode-pill"
          />
        </div>

        <form onSubmit={handleSearch} className="relative mt-6">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={
              searchType === 'tag'
                ? 'Search tags (e.g. React, Design, Backend)…'
                : 'Search titles and story content…'
            }
            className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] py-4 pl-6 pr-16 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-lg focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            aria-label="Search"
            className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-md"
          >
            <SearchIcon size={18} />
          </motion.button>
        </form>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <SkeletonPostCard key={n} />
          ))}
        </div>
      ) : hasSearched ? (
        <div>
          <div className="mb-8 flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
            <h2 className="font-display text-2xl font-bold">
              Results for {searchType === 'tag' ? '#' : ''}“{currentQuery}”
            </h2>
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              {results.length} {results.length === 1 ? 'article' : 'articles'}
            </span>
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {results.map((post, i) => (
                <PostCard key={post._id} post={post} index={i} />
              ))}
            </div>
          ) : (
            <div className="surface-card rounded-3xl p-14 text-center">
              <SearchIcon size={36} className="mx-auto mb-3 text-[var(--text-muted)]" />
              <h3 className="font-display text-xl font-bold">No matching stories</h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Try another keyword or switch between Title &amp; Tags.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default Search;

import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button, Wordmark } from './index';

/** Thin public top bar for landing / auth screens (DESIGN.md §5.4). */
export default function PublicTopBar({ showSearch = true, minimal = false }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!showSearch) return undefined;
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSearch]);

  const onSubmit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/scholarships?search=${encodeURIComponent(term)}` : '/scholarships');
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-m-line bg-m-bg/90">
      <div className="mx-auto flex h-[52px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Wordmark />

        {showSearch && (
          <form onSubmit={onSubmit} role="search" className="ml-4 hidden flex-1 max-w-sm md:block">
            <label htmlFor="topbar-search" className="sr-only">Search scholarships</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-m-muted" aria-hidden />
              <input
                id="topbar-search"
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search scholarships"
                className="h-8 w-full rounded-md border border-m-line bg-m-panel pl-8 pr-8 text-xs text-m-ink placeholder:text-m-muted focus:border-m-teal focus:outline-none focus:ring-2 focus:ring-m-teal/30"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-m-line px-1.5 font-data text-[10px] text-m-muted">/</kbd>
            </div>
          </form>
        )}

        <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Main">
          {!minimal && (
            <>
              <Link to="/scholarships" className="m-focus hidden rounded-md px-3 py-2 text-xs font-medium text-m-body hover:text-m-ink lg:block">
                Scholarships
              </Link>
              <Link to="/mentors" className="m-focus hidden rounded-md px-3 py-2 text-xs font-medium text-m-body hover:text-m-ink lg:block">
                Mentors
              </Link>
              <Button to="/login" variant="ghost" size="sm">Sign in</Button>
            </>
          )}
          <Button to="/signup" variant={minimal ? 'secondary' : 'primary'} size="sm">
            <span className="sm:hidden">Sign up</span>
            <span className="hidden sm:inline">Create account</span>
          </Button>
        </nav>
      </div>
    </header>
  );
}

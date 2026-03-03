'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { STATES } from '@/lib/constants';

interface SearchResult {
  name: string;
  slug: string;
  category: string;
  unit: string;
  state: string;
}

export default function SearchBar({ large = false }: { large?: boolean }) {
  const [query, setQuery] = useState('');
  const [state, setState] = useState('india');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Debounced search
  const search = useCallback(async (q: string, s: string) => {
    if (q.length < 1) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&state=${s}`);
      const data = await res.json();
      setResults(data.results || []);
      setIsOpen(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      search(query, state);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, state, search]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function navigateToItem(slug: string) {
    const suffix = state === 'india' ? 'india' : state;
    router.push(`/${slug}-price-${suffix}`);
    setIsOpen(false);
    setQuery('');
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
      navigateToItem(results[focusedIndex].slug);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  function highlightMatch(text: string) {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-teal-100 text-teal-900 rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  }

  const categoryIcons: Record<string, string> = {
    metals: '🥇',
    vegetables: '🥬',
    grains: '🌾',
    energy: '⛽',
    agriculture: '🌱',
    'industrial-materials': '🏭',
  };

  return (
    <div ref={wrapperRef} className="w-full relative">
      <div
        className={`flex flex-col sm:flex-row gap-2 sm:gap-0 ${
          large
            ? 'bg-white rounded-2xl shadow-xl border border-gray-200 p-2 sm:p-2'
            : 'bg-white rounded-xl shadow-md border border-gray-200 p-1.5'
        }`}
      >
        {/* State selector */}
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className={`bg-gray-50 border-0 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-teal-500 cursor-pointer ${
            large ? 'px-4 py-3 sm:py-0 sm:w-40' : 'px-3 py-2 sm:py-0 sm:w-32'
          }`}
        >
          {STATES.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>

        {/* Divider */}
        <div className="hidden sm:block w-px bg-gray-200 mx-2"></div>

        {/* Search input */}
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search gold, onion, rice, petrol..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFocusedIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => results.length > 0 && setIsOpen(true)}
            className={`w-full bg-transparent outline-none text-gray-800 placeholder:text-gray-400 ${
              large ? 'text-base sm:text-lg px-3 py-3 sm:py-0' : 'text-sm px-3 py-2 sm:py-0'
            }`}
            role="combobox"
            aria-expanded={isOpen}
            aria-autocomplete="list"
          />
          {loading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        {/* Search button */}
        <button
          onClick={() => {
            if (results.length > 0) {
              navigateToItem(results[0].slug);
            }
          }}
          className={`bg-teal-700 hover:bg-teal-800 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 ${
            large ? 'px-6 py-3 sm:py-0 text-base' : 'px-4 py-2 sm:py-0 text-sm'
          }`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <span className="sm:inline">Search</span>
        </button>
      </div>

      {/* Autocomplete dropdown */}
      {isOpen && results.length > 0 && (
        <div
          className="absolute mt-2 w-full bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50 max-h-80 overflow-y-auto"
          role="listbox"
        >
          {results.map((result, index) => (
            <button
              key={`${result.slug}-${result.state}`}
              onClick={() => navigateToItem(result.slug)}
              onMouseEnter={() => setFocusedIndex(index)}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors ${
                index === focusedIndex ? 'bg-teal-50' : 'hover:bg-gray-50'
              }`}
              role="option"
              aria-selected={index === focusedIndex}
            >
              <span className="text-xl">{categoryIcons[result.category] || '📦'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900">
                  {highlightMatch(result.name)}
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                  <span className="capitalize">{result.category.replace('-', ' ')}</span>
                  <span>•</span>
                  <span>{result.unit}</span>
                </div>
              </div>
              <svg className="w-4 h-4 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      )}

      {isOpen && query.length > 0 && results.length === 0 && !loading && (
        <div className="absolute mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-6 text-center z-50">
          <p className="text-gray-500 text-sm">No commodities found for &quot;{query}&quot;</p>
          <p className="text-gray-400 text-xs mt-1">Try searching for gold, onion, rice, or petrol</p>
        </div>
      )}
    </div>
  );
}

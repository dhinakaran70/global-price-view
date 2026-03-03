'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CATEGORIES, STATES } from '@/lib/constants';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-teal-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">GP</span>
            </div>
            <div className="leading-tight">
              <span className="font-bold text-teal-800 text-sm sm:text-base">GlobalPriceView</span>
              <span className="text-[10px] sm:text-xs text-amber-600 block -mt-0.5">India Edition</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className="px-3 py-2 text-sm text-gray-700 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
            >
              Home
            </Link>

            {/* Categories Dropdown */}
            <div className="relative group">
              <button className="px-3 py-2 text-sm text-gray-700 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors flex items-center gap-1">
                Categories
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute left-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 first:rounded-t-lg last:rounded-b-lg"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* States Dropdown */}
            <div className="relative group">
              <button className="px-3 py-2 text-sm text-gray-700 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors flex items-center gap-1">
                States
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute left-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                {STATES.filter((s) => s.slug !== 'india').map((state) => (
                  <Link
                    key={state.slug}
                    href={`/state/${state.slug}`}
                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 first:rounded-t-lg last:rounded-b-lg"
                  >
                    {state.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/india-trending-commodities"
              className="px-3 py-2 text-sm text-gray-700 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
            >
              Trending
            </Link>
            <Link
              href="/blog"
              className="px-3 py-2 text-sm text-gray-700 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
            >
              Blog
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 space-y-1">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-md"
            >
              Home
            </Link>
            <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Categories
            </div>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                onClick={() => setMenuOpen(false)}
                className="block px-6 py-2 text-sm text-gray-600 hover:bg-teal-50 hover:text-teal-700 rounded-md"
              >
                {cat.name}
              </Link>
            ))}
            <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              States
            </div>
            {STATES.filter((s) => s.slug !== 'india').map((state) => (
              <Link
                key={state.slug}
                href={`/state/${state.slug}`}
                onClick={() => setMenuOpen(false)}
                className="block px-6 py-2 text-sm text-gray-600 hover:bg-teal-50 hover:text-teal-700 rounded-md"
              >
                {state.name}
              </Link>
            ))}
            <Link
              href="/india-trending-commodities"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-md"
            >
              🔥 Trending
            </Link>
            <Link
              href="/blog"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-md"
            >
              📝 Blog
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

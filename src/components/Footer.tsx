import Link from 'next/link';
import { CATEGORIES, STATES } from '@/lib/constants';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">GP</span>
              </div>
              <div>
                <span className="font-bold text-white text-sm">GlobalPriceView</span>
                <span className="text-xs text-amber-500 block -mt-0.5">India Edition</span>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              India's most comprehensive commodity price tracking platform. Live prices,
              historical charts, and AI-powered forecasts.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Categories</h3>
            <ul className="space-y-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-sm text-gray-400 hover:text-teal-400 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* States */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Price by State</h3>
            <ul className="space-y-2">
              {STATES.filter((s) => s.slug !== 'india').map((state) => (
                <li key={state.slug}>
                  <Link
                    href={`/state/${state.slug}`}
                    className="text-sm text-gray-400 hover:text-teal-400 transition-colors"
                  >
                    {state.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/india-trending-commodities" className="text-sm text-gray-400 hover:text-teal-400 transition-colors">
                  Trending Commodities
                </Link>
              </li>
              <li>
                <Link href="/gold-price-india" className="text-sm text-gray-400 hover:text-teal-400 transition-colors">
                  Gold Price Today
                </Link>
              </li>
              <li>
                <Link href="/petrol-price-india" className="text-sm text-gray-400 hover:text-teal-400 transition-colors">
                  Petrol Price Today
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-gray-400 hover:text-teal-400 transition-colors">
                  Blog & Articles
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} GlobalPriceView. All rights reserved. Prices are indicative and for informational purposes only.
          </p>
          <div className="flex gap-4">
            <Link href="/sitemap.xml" className="text-xs text-gray-500 hover:text-gray-300">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

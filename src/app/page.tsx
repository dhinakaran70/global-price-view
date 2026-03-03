import SearchBar from '@/components/SearchBar';
import CommodityCard from '@/components/CommodityCard';
import { WebSiteJsonLd } from '@/components/JsonLd';
import Link from 'next/link';
import { CATEGORIES, STATES } from '@/lib/constants';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';

// Revalidate homepage every 6 hours
export const revalidate = 21600;

interface TrendingItem {
  name: string;
  slug: string;
  category: string;
  unit: string;
  currentPrice: number;
  changePercent: number;
}

async function getTrending(): Promise<TrendingItem[]> {
  try {
    await dbConnect();

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const items = await Item.find({}).lean();
    const trending: TrendingItem[] = [];

    for (const item of items) {
      const recentPrices = await Price.find({
        item_id: item._id,
        state: 'india',
        city: '',
        date: { $gte: sevenDaysAgo },
      })
        .sort({ date: -1 })
        .select('price -_id')
        .limit(7)
        .lean();

      const prevPrices = await Price.find({
        item_id: item._id,
        state: 'india',
        city: '',
        date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      })
        .sort({ date: -1 })
        .select('price -_id')
        .limit(7)
        .lean();

      if (recentPrices.length > 0 && prevPrices.length > 0) {
        const currentPrice = recentPrices[0].price;
        const prevAvg = prevPrices.reduce((s, p) => s + p.price, 0) / prevPrices.length;
        const changePercent = ((currentPrice - prevAvg) / prevAvg) * 100;

        trending.push({
          name: item.name,
          slug: item.slug,
          category: item.category,
          unit: item.unit,
          currentPrice,
          changePercent: Math.round(changePercent * 100) / 100,
        });
      }
    }

    trending.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
    return trending.slice(0, 8);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const trending = await getTrending();

  return (
    <>
      <WebSiteJsonLd />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-800 via-teal-700 to-teal-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-teal-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-400 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20 relative z-10">
          <div className="text-center mb-8">
            <span className="inline-block bg-amber-500/20 text-amber-300 text-xs font-medium px-3 py-1 rounded-full mb-4">
              🇮🇳 India&apos;s #1 Commodity Price Tracker
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Track Commodity Prices
              <br />
              <span className="text-teal-300">Across India</span>
            </h1>
            <p className="text-teal-200 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Live prices, historical charts & AI forecasts for gold, vegetables, grains,
              fuel and more — updated daily for every Indian state.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <SearchBar large />
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {['Gold', 'Onion', 'Rice', 'Petrol', 'Tomato', 'Silver'].map((name) => (
              <Link
                key={name}
                href={`/${name.toLowerCase()}-price-india`}
                className="text-xs bg-white/10 hover:bg-white/20 text-teal-100 px-3 py-1.5 rounded-full transition-colors"
              >
                {name} Price
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              🔥 Trending in India
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Commodities with highest price movement this week
            </p>
          </div>
          <Link
            href="/india-trending-commodities"
            className="text-sm text-teal-700 hover:text-teal-800 font-medium hidden sm:block"
          >
            View all →
          </Link>
        </div>

        {trending.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trending.map((item) => (
              <CommodityCard key={item.slug} {...item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-2xl">
            <p className="text-gray-500">
              No data yet. Run the seed script to populate commodities.
            </p>
            <code className="text-xs bg-gray-100 px-3 py-1 rounded mt-2 inline-block">
              npx tsx src/scripts/seed.ts
            </code>
          </div>
        )}

        <div className="mt-4 sm:hidden text-center">
          <Link
            href="/india-trending-commodities"
            className="text-sm text-teal-700 font-medium"
          >
            View all trending →
          </Link>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Browse by Category
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => {
            const icons: Record<string, string> = {
              agriculture: '🌱',
              vegetables: '🥬',
              metals: '🥇',
              energy: '⛽',
              grains: '🌾',
              'industrial-materials': '🏭',
            };
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="bg-white rounded-xl border border-gray-200 p-4 text-center hover:shadow-md hover:border-teal-200 transition-all group"
              >
                <span className="text-3xl block mb-2">{icons[cat.slug] || '📦'}</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-teal-700">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* States Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Prices by State
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATES.filter((s) => s.slug !== 'india').map((state) => (
            <Link
              key={state.slug}
              href={`/state/${state.slug}`}
              className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 hover:shadow-md hover:border-teal-200 transition-all group"
            >
              <h3 className="font-semibold text-gray-900 group-hover:text-teal-700 transition-colors">
                {state.name}
              </h3>
              <p className="text-xs text-gray-500 mt-1">View all commodity prices →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* SEO Content Block */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            About GlobalPriceView – India Edition
          </h2>
          <div className="prose prose-sm text-gray-600 max-w-none leading-relaxed space-y-3">
            <p>
              GlobalPriceView is India&apos;s comprehensive commodity price tracking platform.
              We provide live, daily-updated prices for essential commodities including gold,
              silver, vegetables, grains, and fuel across all major Indian states — Tamil Nadu,
              Karnataka, Maharashtra, and Delhi.
            </p>
            <p>
              Whether you&apos;re checking today&apos;s gold price in Tamil Nadu, tracking onion
              price trends in Maharashtra, or comparing petrol prices across states,
              GlobalPriceView gives you accurate data with interactive historical charts and
              AI-powered price forecasts.
            </p>
            <p>
              Our platform is designed for Indian buyers, traders, and analysts who need
              reliable commodity intelligence. All prices are displayed in INR (₹) and
              updated daily from market sources.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

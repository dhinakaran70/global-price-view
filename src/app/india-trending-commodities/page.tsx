import { Metadata } from 'next';
import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';
import { SITE_URL, formatINR, slugToTitle } from '@/lib/constants';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'Trending Commodity Prices in India – Most Volatile',
  description:
    'See which commodity prices are moving the most in India today. Track the most volatile prices for gold, onion, rice, petrol, and 100+ commodities.',
  openGraph: {
    title: 'Trending Commodity Prices India – GlobalPriceView',
    description:
      'Most volatile commodity prices in India — see what is rising and falling right now.',
    url: `${SITE_URL}/india-trending-commodities`,
  },
  alternates: {
    canonical: `${SITE_URL}/india-trending-commodities`,
  },
};

export default async function TrendingPage() {
  await dbConnect();

  const items = await Item.find({}).lean();
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const trending = await Promise.all(
    items.map(async (item) => {
      // recent week prices
      const recentPrices = await Price.find({
        item_id: item._id,
        state: 'india',
        city: '',
        date: { $gte: sevenDaysAgo },
      })
        .sort({ date: -1 })
        .select('price date -_id')
        .lean();

      // previous week prices
      const prevPrices = await Price.find({
        item_id: item._id,
        state: 'india',
        city: '',
        date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      })
        .select('price -_id')
        .lean();

      const currentPrice = recentPrices[0]?.price || 0;
      const avgRecent =
        recentPrices.length > 0
          ? recentPrices.reduce((s, p) => s + p.price, 0) / recentPrices.length
          : 0;
      const avgPrev =
        prevPrices.length > 0
          ? prevPrices.reduce((s, p) => s + p.price, 0) / prevPrices.length
          : avgRecent;
      const changePercent =
        avgPrev > 0 ? ((avgRecent - avgPrev) / avgPrev) * 100 : 0;

      // 7-day min/max
      const weekPrices = recentPrices.map((p) => p.price);
      const weekHigh = weekPrices.length ? Math.max(...weekPrices) : currentPrice;
      const weekLow = weekPrices.length ? Math.min(...weekPrices) : currentPrice;

      return {
        name: item.name,
        slug: item.slug,
        category: item.category,
        unit: item.unit,
        currentPrice,
        changePercent: Math.round(changePercent * 100) / 100,
        absChange: Math.abs(changePercent),
        weekHigh,
        weekLow,
      };
    })
  );

  // Sort by absolute change (most volatile first)
  trending.sort((a, b) => b.absChange - a.absChange);

  const gainers = trending.filter((t) => t.changePercent > 0);
  const losers = trending.filter((t) => t.changePercent < 0);

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Trending', url: '/india-trending-commodities' },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-teal-700">Home</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium">Trending</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          Trending Commodity Prices in India
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Commodities with the biggest price movements this week
        </p>

        {/* Top movers summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-green-800 mb-3">Top Gainers</h2>
            <div className="space-y-2">
              {gainers.slice(0, 5).map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}-price-india`}
                  className="flex items-center justify-between group"
                >
                  <span className="text-sm text-gray-900 group-hover:text-teal-700">
                    {item.name}
                  </span>
                  <span className="text-sm font-mono font-medium text-green-700">
                    +{item.changePercent.toFixed(2)}%
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-red-800 mb-3">Top Decliners</h2>
            <div className="space-y-2">
              {losers.slice(0, 5).map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}-price-india`}
                  className="flex items-center justify-between group"
                >
                  <span className="text-sm text-gray-900 group-hover:text-teal-700">
                    {item.name}
                  </span>
                  <span className="text-sm font-mono font-medium text-red-700">
                    {item.changePercent.toFixed(2)}%
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Full table */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">All Commodities by Volatility</h2>
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wider">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Commodity</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">7D Change</th>
                  <th className="px-4 py-3 text-right">Week High</th>
                  <th className="px-4 py-3 text-right">Week Low</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {trending.map((item, i) => (
                  <tr key={item.slug} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/${item.slug}-price-india`}
                        className="font-medium text-gray-900 hover:text-teal-700"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs text-gray-400 ml-1">/{item.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 capitalize">
                      {slugToTitle(item.category)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium">
                      {formatINR(item.currentPrice)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-medium ${
                        item.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.changePercent >= 0 ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-gray-600">
                      {formatINR(item.weekHigh)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-gray-600">
                      {formatINR(item.weekLow)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SEO text */}
        <div className="mt-10 bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Understanding Commodity Price Trends in India
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            Commodity prices in India are influenced by multiple factors including seasonal demand,
            monsoon patterns, global market movements, government policies, and supply chain dynamics.
            Our trending page helps you quickly identify which commodities are experiencing the most
            significant price movements.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            Volatility is measured by the percentage change in average price over the last 7 days
            compared to the previous 7 days. Commodities like onion and tomato often show higher
            volatility due to perishability and seasonal supply fluctuations, while metals like
            gold and silver tend to follow international market trends.
          </p>
        </div>
      </div>
    </>
  );
}

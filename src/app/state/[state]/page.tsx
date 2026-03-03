import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';
import { STATES, STATE_MAP, SITE_URL, slugToTitle } from '@/lib/constants';
import { BreadcrumbJsonLd } from '@/components/JsonLd';
import CommodityCard from '@/components/CommodityCard';

export const revalidate = 21600;

export async function generateStaticParams() {
  return STATES.filter((s) => s.slug !== 'india').map((s) => ({ state: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const { state } = await params;
  const stateName = STATE_MAP[state] || slugToTitle(state);

  return {
    title: `Commodity Prices in ${stateName} – Live Charts & Trends`,
    description: `Track live commodity prices in ${stateName}. View gold, onion, rice, petrol, and other commodity prices with historical charts and forecasts.`,
    openGraph: {
      title: `${stateName} Commodity Prices – GlobalPriceView`,
      description: `Live commodity prices in ${stateName} with charts and forecasts.`,
      url: `${SITE_URL}/state/${state}`,
    },
    alternates: {
      canonical: `${SITE_URL}/state/${state}`,
    },
  };
}

export default async function StatePage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  const stateName = STATE_MAP[state];
  if (!stateName) notFound();
  if (state === 'india') notFound(); // india is not a state page

  await dbConnect();
  const items = await Item.find({ states: state }).lean();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  const itemsWithPrices = await Promise.all(
    items.map(async (item) => {
      const recent = await Price.findOne({
        item_id: item._id,
        state,
        city: '',
      })
        .sort({ date: -1 })
        .select('price')
        .lean();

      const prevPrices = await Price.find({
        item_id: item._id,
        state,
        city: '',
        date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      })
        .select('price -_id')
        .lean();

      const currentPrice = recent?.price || 0;
      const prevAvg =
        prevPrices.length > 0
          ? prevPrices.reduce((s, p) => s + p.price, 0) / prevPrices.length
          : currentPrice;
      const changePercent =
        prevAvg > 0 ? ((currentPrice - prevAvg) / prevAvg) * 100 : 0;

      return {
        name: item.name,
        slug: item.slug,
        category: item.category,
        unit: item.unit,
        currentPrice,
        changePercent: Math.round(changePercent * 100) / 100,
      };
    })
  );

  // Group by category
  const grouped: Record<string, typeof itemsWithPrices> = {};
  for (const item of itemsWithPrices) {
    const cat = item.category;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  }

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: stateName, url: `/state/${state}` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-teal-700">Home</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium">{stateName}</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          Commodity Prices in {stateName}
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Live commodity prices in {stateName} with interactive charts and AI-powered forecasts
        </p>

        {Object.entries(grouped).map(([category, catItems]) => (
          <div key={category} className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 capitalize">
                {slugToTitle(category)}
              </h2>
              <Link
                href={`/category/${category}`}
                className="text-sm text-teal-700 hover:text-teal-800 font-medium"
              >
                View all &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {catItems.map((item) => (
                <CommodityCard
                  key={item.slug}
                  {...item}
                  state={state}
                />
              ))}
            </div>
          </div>
        ))}

        {itemsWithPrices.length === 0 && (
          <div className="text-center py-16 bg-gray-50 rounded-2xl">
            <p className="text-gray-500">No commodities found for {stateName}.</p>
          </div>
        )}

        {/* SEO text */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            About Commodity Prices in {stateName}
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            GlobalPriceView provides daily updated commodity prices for {stateName}.
            Track gold, silver, onion, rice, wheat, petrol, diesel, and more with interactive
            historical price charts and AI-powered forecast predictions. Compare prices across
            different cities and make informed purchasing and investment decisions.
          </p>
        </div>

        {/* Other states */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Prices in Other States</h3>
          <div className="flex flex-wrap gap-2">
            {STATES.filter((s) => s.slug !== 'india' && s.slug !== state).map((s) => (
              <Link
                key={s.slug}
                href={`/state/${s.slug}`}
                className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-teal-50 text-xs text-gray-700 hover:text-teal-800 transition-colors"
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

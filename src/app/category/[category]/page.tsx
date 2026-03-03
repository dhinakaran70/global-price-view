import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';
import { CATEGORIES, CATEGORY_MAP, SITE_URL, slugToTitle } from '@/lib/constants';
import { BreadcrumbJsonLd } from '@/components/JsonLd';
import CommodityCard from '@/components/CommodityCard';

export const revalidate = 21600;

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const categoryName = CATEGORY_MAP[category] || slugToTitle(category);

  return {
    title: `${categoryName} Commodity Prices in India – Live Charts & Trends`,
    description: `Track live ${categoryName.toLowerCase()} commodity prices across India. View historical charts, price forecasts, and state-wise comparisons for all ${categoryName.toLowerCase()} commodities.`,
    openGraph: {
      title: `${categoryName} Prices India – GlobalPriceView`,
      description: `Live ${categoryName.toLowerCase()} commodity prices in India with charts and forecasts.`,
      url: `${SITE_URL}/category/${category}`,
    },
    alternates: {
      canonical: `${SITE_URL}/category/${category}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryName = CATEGORY_MAP[category];
  if (!categoryName) notFound();

  await dbConnect();
  const items = await Item.find({ category }).lean();

  // Get latest price + change for each item
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  const itemsWithPrices = await Promise.all(
    items.map(async (item) => {
      const recent = await Price.findOne({
        item_id: item._id,
        state: 'india',
        city: '',
      })
        .sort({ date: -1 })
        .select('price')
        .lean();

      const prevPrices = await Price.find({
        item_id: item._id,
        state: 'india',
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

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: categoryName, url: `/category/${category}` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-teal-700">Home</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium">{categoryName}</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          {categoryName} Prices in India
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Live {categoryName.toLowerCase()} commodity prices across all Indian states with charts and forecasts
        </p>

        {itemsWithPrices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {itemsWithPrices.map((item) => (
              <CommodityCard key={item.slug} {...item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 rounded-2xl">
            <p className="text-gray-500">No commodities found in this category.</p>
          </div>
        )}

        {/* SEO text */}
        <div className="mt-10 bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            About {categoryName} Prices in India
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Track the latest {categoryName.toLowerCase()} commodity prices across India on GlobalPriceView.
            Our platform provides daily updated prices for all {categoryName.toLowerCase()} commodities
            with interactive historical charts and AI-powered price forecasts. Compare prices across
            Tamil Nadu, Karnataka, Maharashtra, and Delhi to make informed decisions.
          </p>
        </div>
      </div>
    </>
  );
}

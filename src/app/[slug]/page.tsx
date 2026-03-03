import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';
import { SITE_URL, slugToTitle, STATES, CITIES } from '@/lib/constants';
import { predictPrices } from '@/lib/forecast';
import CommodityPriceSection from '@/components/CommodityPriceSection';
import SEOContentBlock from '@/components/SEOContentBlock';
import { CommodityJsonLd, BreadcrumbJsonLd, FAQJsonLd } from '@/components/JsonLd';
import SearchBar from '@/components/SearchBar';
import Link from 'next/link';

// Revalidate every 6 hours so prices stay relatively fresh
export const revalidate = 21600;
// Allow pages not pre-rendered at build to be generated on-demand
export const dynamicParams = true;

// Parse slug like "gold-price-india" or "gold-price-tamil-nadu" or "gold-price-chennai"
function parseSlug(rawSlug: string): { itemSlug: string; location: string; locationType: 'country' | 'state' | 'city' } | null {
  const parts = rawSlug.split('-price-');
  if (parts.length !== 2) return null;
  const itemSlug = parts[0];
  const location = parts[1];

  // Check if it's a state
  const isState = STATES.some((s) => s.slug === location);
  if (isState || location === 'india') {
    return { itemSlug, location, locationType: location === 'india' ? 'country' : 'state' };
  }

  // Check if it's a city
  for (const stateSlug of Object.keys(CITIES)) {
    const city = CITIES[stateSlug]?.find((c) => c.slug === location);
    if (city) {
      return { itemSlug, location, locationType: 'city' };
    }
  }

  return { itemSlug, location, locationType: 'state' };
}

function findCityState(citySlug: string): string {
  for (const [stateSlug, cities] of Object.entries(CITIES)) {
    if (cities.some((c) => c.slug === citySlug)) return stateSlug;
  }
  return 'india';
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const parsed = parseSlug(slug);
  if (!parsed) return { title: 'Not Found' };

  await dbConnect();
  const item = await Item.findOne({ slug: parsed.itemSlug }).lean();
  if (!item) return { title: 'Not Found' };

  const locationName = slugToTitle(parsed.location);
  const title = `${item.name} Price Today in ${locationName} – Live Chart & Forecast`;
  const description = `Check live ${item.name} prices in ${locationName}, view historical price charts, and ${item.name.toLowerCase()} price forecast. Updated daily on GlobalPriceView.`;

  return {
    title,
    description,
    keywords: [
      `${item.name.toLowerCase()} price today in ${locationName.toLowerCase()}`,
      `${item.name.toLowerCase()} price ${locationName.toLowerCase()}`,
      `${item.name.toLowerCase()} historical chart India`,
      `${item.name.toLowerCase()} forecast India`,
      `${item.name.toLowerCase()} price trend ${locationName.toLowerCase()}`,
    ],
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${slug}`,
      type: 'website',
      locale: 'en_IN',
    },
    alternates: {
      canonical: `${SITE_URL}/${slug}`,
    },
  };
}

export async function generateStaticParams() {
  try {
    await dbConnect();
    const items = await Item.find({}).select('slug').lean();
    const params: { slug: string }[] = [];

    for (const item of items) {
      // India
      params.push({ slug: `${item.slug}-price-india` });
      // States
      for (const state of STATES) {
        if (state.slug !== 'india') {
          params.push({ slug: `${item.slug}-price-${state.slug}` });
        }
      }
      // Cities
      for (const cities of Object.values(CITIES)) {
        for (const city of cities) {
          params.push({ slug: `${item.slug}-price-${city.slug}` });
        }
      }
    }
    return params;
  } catch {
    return [];
  }
}

export default async function CommodityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const parsed = parseSlug(slug);
  if (!parsed) notFound();

  await dbConnect();
  const item = await Item.findOne({ slug: parsed.itemSlug }).lean();
  if (!item) notFound();

  const locationName = slugToTitle(parsed.location);

  // Determine state and city for queries
  let queryState = parsed.location;
  let queryCity = '';
  if (parsed.locationType === 'city') {
    queryState = findCityState(parsed.location);
    queryCity = parsed.location;
  }

  // Fetch 30-day prices
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const priceFilter: Record<string, unknown> = {
    item_id: item._id,
    state: queryState === 'india' ? 'india' : queryState,
    date: { $gte: thirtyDaysAgo },
  };
  if (queryCity) {
    priceFilter.city = queryCity;
  } else {
    priceFilter.city = '';
  }

  const prices = await Price.find(priceFilter)
    .sort({ date: 1 })
    .select('price date -_id')
    .lean();

  const priceData = prices.map((p) => ({
    price: p.price,
    date: p.date.toISOString().split('T')[0],
  }));

  // Current price & 7-day change
  const currentPrice = priceData.length > 0 ? priceData[priceData.length - 1].price : 0;
  const sevenDaysAgoPrice =
    priceData.length >= 7 ? priceData[priceData.length - 7].price : priceData[0]?.price || 0;
  const change7d =
    sevenDaysAgoPrice > 0 ? ((currentPrice - sevenDaysAgoPrice) / sevenDaysAgoPrice) * 100 : 0;

  // Fetch 1-year prices for high/low
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const yearPriceFilter: Record<string, unknown> = {
    item_id: item._id,
    state: queryState === 'india' ? 'india' : queryState,
    date: { $gte: oneYearAgo },
  };
  if (queryCity) {
    yearPriceFilter.city = queryCity;
  } else {
    yearPriceFilter.city = '';
  }

  const yearPrices = await Price.find(yearPriceFilter)
    .select('price -_id')
    .lean();

  const allPriceValues = yearPrices.map((p) => p.price);
  const highestPrice = allPriceValues.length > 0 ? Math.max(...allPriceValues) : 0;
  const lowestPrice = allPriceValues.length > 0 ? Math.min(...allPriceValues) : 0;

  // Get 90-day historical for forecast
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const forecastFilter: Record<string, unknown> = {
    item_id: item._id,
    state: queryState === 'india' ? 'india' : queryState,
    date: { $gte: ninetyDaysAgo },
  };
  if (queryCity) {
    forecastFilter.city = queryCity;
  } else {
    forecastFilter.city = '';
  }

  const historicalForForecast = await Price.find(forecastFilter)
    .sort({ date: 1 })
    .select('price date -_id')
    .lean();

  const forecastInput = historicalForForecast.map((p) => ({
    price: p.price,
    date: p.date.toISOString().split('T')[0],
  }));

  const forecast7 = predictPrices(forecastInput, 7);
  const forecast30 = predictPrices(forecastInput, 30);

  // Breadcrumb items
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: item.category.charAt(0).toUpperCase() + item.category.slice(1).replace('-', ' '), url: `/category/${item.category}` },
    { name: `${item.name} Price – ${locationName}`, url: `/${slug}` },
  ];

  // FAQ for structured data
  const faqQuestions = [
    {
      question: `What is the current ${item.name} price in ${locationName}?`,
      answer: `The current ${item.name} price in ${locationName} is ₹${currentPrice.toLocaleString('en-IN')} ${item.unit}. Prices are updated daily on GlobalPriceView.`,
    },
    {
      question: `How has ${item.name} price changed in ${locationName} this week?`,
      answer: `${item.name} prices in ${locationName} have ${change7d >= 0 ? 'increased' : 'decreased'} by ${Math.abs(change7d).toFixed(1)}% over the last 7 days.`,
    },
    {
      question: `What is the ${item.name} price forecast for ${locationName}?`,
      answer: `Based on historical trends and our forecasting model, ${item.name} prices in ${locationName} are expected to ${forecast7.length > 0 && forecast7[forecast7.length - 1].price > currentPrice ? 'increase' : 'decrease'} over the next 7 days. View detailed forecasts on the chart above.`,
    },
  ];

  return (
    <>
      <CommodityJsonLd
        name={item.name}
        slug={item.slug}
        description={item.description}
        price={currentPrice}
        currency="INR"
        unit={item.unit}
        state={locationName}
        url={`${SITE_URL}/${slug}`}
      />
      <BreadcrumbJsonLd items={breadcrumbs} />
      <FAQJsonLd questions={faqQuestions} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6 overflow-x-auto">
          {breadcrumbs.map((crumb, i) => (
            <span key={crumb.url} className="flex items-center gap-2 whitespace-nowrap">
              {i > 0 && <span className="text-gray-300">/</span>}
              {i < breadcrumbs.length - 1 ? (
                <Link href={crumb.url} className="hover:text-teal-700 transition-colors">
                  {crumb.name}
                </Link>
              ) : (
                <span className="text-gray-900 font-medium">{crumb.name}</span>
              )}
            </span>
          ))}
        </nav>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {item.name} Price Today in {locationName}
          </h1>
          <p className="text-gray-500 text-sm sm:text-base">
            Live {item.name.toLowerCase()} price chart, historical data & {item.name.toLowerCase()} price forecast for {locationName}
          </p>
        </div>

        {/* Quick stats bar + Charts (client component for metal unit support) */}
        <CommodityPriceSection
          slug={item.slug}
          queryState={queryState}
          queryCity={queryCity}
          priceData={priceData}
          forecast30={forecast30}
          itemName={item.name}
          unit={item.unit}
          category={item.category}
          currentPrice={currentPrice}
          change7d={change7d}
          highestPrice={highestPrice}
          lowestPrice={lowestPrice}
        />

        {/* Search */}
        <div className="mb-8">
          <SearchBar />
        </div>

        {/* SEO Content Block */}
        <div className="mb-6">
          <SEOContentBlock
            itemName={item.name}
            stateName={locationName}
            currentPrice={currentPrice}
            unit={item.unit}
            change7d={change7d}
            highestPrice={highestPrice}
            lowestPrice={lowestPrice}
            slug={item.slug}
            stateSlug={parsed.location}
          />
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqQuestions.map((faq, i) => (
              <details key={i} className="group">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-medium text-gray-800 py-2 hover:text-teal-700">
                  {faq.question}
                  <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform shrink-0 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <p className="text-sm text-gray-600 pb-2 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Related links */}
        <div className="bg-gray-50 rounded-2xl p-4 sm:p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">
            Related Price Pages
          </h2>
          <div className="flex flex-wrap gap-2">
            {STATES.filter((s) => s.slug !== parsed.location && s.slug !== 'india').map((s) => (
              <Link
                key={s.slug}
                href={`/${item.slug}-price-${s.slug}`}
                className="text-xs bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full hover:border-teal-300 hover:text-teal-700 transition-colors"
              >
                {item.name} in {s.name}
              </Link>
            ))}
            {parsed.location !== 'india' && (
              <Link
                href={`/${item.slug}-price-india`}
                className="text-xs bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full hover:border-teal-300 hover:text-teal-700 transition-colors"
              >
                {item.name} in India
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

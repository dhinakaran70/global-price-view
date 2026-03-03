import { formatINR, slugToTitle } from '@/lib/constants';

interface SEOContentBlockProps {
  itemName: string;
  stateName: string;
  currentPrice: number;
  unit: string;
  change7d: number;
  highestPrice: number;
  lowestPrice: number;
  slug: string;
  stateSlug: string;
}

export default function SEOContentBlock({
  itemName,
  stateName,
  currentPrice,
  unit,
  change7d,
  highestPrice,
  lowestPrice,
  slug,
  stateSlug,
}: SEOContentBlockProps) {
  const isUp = change7d >= 0;
  const trendWord = isUp ? 'increased' : 'decreased';
  const otherStates = ['tamil-nadu', 'karnataka', 'maharashtra', 'delhi'].filter(
    (s) => s !== stateSlug
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        {itemName} Price Summary – {stateName}
      </h2>

      {/* Key stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">Current Price</p>
          <p className="text-lg font-bold text-gray-900">{formatINR(currentPrice)}</p>
          <p className="text-xs text-gray-400">{unit}</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">7-Day Change</p>
          <p className={`text-lg font-bold ${isUp ? 'text-green-600' : 'text-red-600'}`}>
            {isUp ? '+' : ''}{change7d.toFixed(2)}%
          </p>
          <p className="text-xs text-gray-400">{isUp ? '▲ Up' : '▼ Down'}</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">12M High</p>
          <p className="text-lg font-bold text-gray-900">{formatINR(highestPrice)}</p>
          <p className="text-xs text-gray-400">Highest</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">12M Low</p>
          <p className="text-lg font-bold text-gray-900">{formatINR(lowestPrice)}</p>
          <p className="text-xs text-gray-400">Lowest</p>
        </div>
      </div>

      {/* SEO paragraph */}
      <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed">
        <p>
          {itemName} prices in {stateName} {trendWord} {Math.abs(change7d).toFixed(1)}% over the
          past 7 days. The current {itemName.toLowerCase()} price is{' '}
          <strong>{formatINR(currentPrice)}</strong> {unit}. The highest recorded{' '}
          {itemName.toLowerCase()} price in the last 12 months was{' '}
          <strong>{formatINR(highestPrice)}</strong>, while the lowest was{' '}
          <strong>{formatINR(lowestPrice)}</strong>.
        </p>
        <p>
          Track the latest {itemName.toLowerCase()} price today in {stateName} with live charts,
          historical data, and price forecasts on GlobalPriceView. Our data is updated daily to help
          you stay informed about {itemName.toLowerCase()} price trends across India.
        </p>
      </div>

      {/* Internal links for SEO */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500 mb-2">
          Also check {itemName.toLowerCase()} prices in:
        </p>
        <div className="flex flex-wrap gap-2">
          {otherStates.map((s) => (
            <a
              key={s}
              href={`/${slug}-price-${s}`}
              className="text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full hover:bg-teal-100 transition-colors"
            >
              {slugToTitle(s)}
            </a>
          ))}
          {stateSlug !== 'india' && (
            <a
              href={`/${slug}-price-india`}
              className="text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full hover:bg-teal-100 transition-colors"
            >
              India (Overall)
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

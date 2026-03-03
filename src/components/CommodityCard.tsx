import Link from 'next/link';
import { formatINR } from '@/lib/constants';

interface CommodityCardProps {
  name: string;
  slug: string;
  category: string;
  unit: string;
  currentPrice: number;
  changePercent: number;
  state?: string;
}

const categoryIcons: Record<string, string> = {
  metals: '🥇',
  vegetables: '🥬',
  grains: '🌾',
  energy: '⛽',
  agriculture: '🌱',
  'industrial-materials': '🏭',
};

export default function CommodityCard({
  name,
  slug,
  category,
  unit,
  currentPrice,
  changePercent,
  state = 'india',
}: CommodityCardProps) {
  const isPositive = changePercent >= 0;

  return (
    <Link
      href={`/${slug}-price-${state}`}
      className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg hover:border-teal-200 transition-all duration-200 group block"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{categoryIcons[category] || '📦'}</span>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm group-hover:text-teal-700 transition-colors">
              {name}
            </h3>
            <p className="text-xs text-gray-500 capitalize">{category.replace('-', ' ')}</p>
          </div>
        </div>
        <div
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {isPositive ? '▲' : '▼'} {Math.abs(changePercent)}%
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xl font-bold text-gray-900">{formatINR(currentPrice)}</p>
            <p className="text-xs text-gray-400">{unit}</p>
          </div>
          <svg
            className="w-5 h-5 text-gray-300 group-hover:text-teal-500 transition-colors"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

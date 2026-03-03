'use client';

import { MetalUnitSelector, useMetalUnit } from './MetalUnitSelector';
import PriceChart, { ForecastChart } from './PriceChart';

interface PricePoint {
  date: string;
  price: number;
}

interface ForecastPoint {
  date: string;
  price: number;
  lower: number;
  upper: number;
}

interface CommodityPriceSectionProps {
  slug: string;
  queryState: string;
  queryCity: string;
  priceData: PricePoint[];
  forecast30: ForecastPoint[];
  itemName: string;
  unit: string;
  category: string;
  currentPrice: number;
  change7d: number;
  highestPrice: number;
  lowestPrice: number;
}

function StatsBar({
  currentPrice,
  change7d,
  unit,
  isMetal,
  highestPrice,
  lowestPrice,
}: {
  currentPrice: number;
  change7d: number;
  unit: string;
  isMetal: boolean;
  highestPrice: number;
  lowestPrice: number;
}) {
  const metalUnit = useMetalUnit();
  const multiplier = isMetal ? metalUnit.multiplier : 1;
  const displayUnit = isMetal ? metalUnit.unitLabel : unit;

  const displayPrice = Math.round(currentPrice * multiplier * 100) / 100;
  const displayHigh = Math.round(highestPrice * multiplier * 100) / 100;
  const displayLow = Math.round(lowestPrice * multiplier * 100) / 100;

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex-1 min-w-[140px]">
        <p className="text-xs text-gray-500">Current Price</p>
        <p className="text-xl font-bold text-gray-900">
          ₹{displayPrice.toLocaleString('en-IN')}
        </p>
        <p className="text-xs text-gray-400">{displayUnit}</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex-1 min-w-[140px]">
        <p className="text-xs text-gray-500">7-Day Change</p>
        <p className={`text-xl font-bold ${change7d >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {change7d >= 0 ? '+' : ''}{change7d.toFixed(2)}%
        </p>
        <p className="text-xs text-gray-400">{change7d >= 0 ? '▲ Trending up' : '▼ Trending down'}</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex-1 min-w-[140px]">
        <p className="text-xs text-gray-500">52-Week High</p>
        <p className="text-xl font-bold text-green-700">
          ₹{displayHigh.toLocaleString('en-IN')}
        </p>
        <p className="text-xs text-gray-400">{displayUnit}</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex-1 min-w-[140px]">
        <p className="text-xs text-gray-500">52-Week Low</p>
        <p className="text-xl font-bold text-red-600">
          ₹{displayLow.toLocaleString('en-IN')}
        </p>
        <p className="text-xs text-gray-400">{displayUnit}</p>
      </div>
    </div>
  );
}

function PriceSectionContent({
  slug,
  queryState,
  queryCity,
  priceData,
  forecast30,
  itemName,
  unit,
  isMetal,
  currentPrice,
  change7d,
  highestPrice,
  lowestPrice,
}: Omit<CommodityPriceSectionProps, 'category'> & { isMetal: boolean }) {
  return (
    <>
      <StatsBar
        currentPrice={currentPrice}
        change7d={change7d}
        unit={unit}
        isMetal={isMetal}
        highestPrice={highestPrice}
        lowestPrice={lowestPrice}
      />

      {/* Historical Chart */}
      <div className="mb-6">
        <PriceChart
          slug={slug}
          state={queryState}
          city={queryCity}
          initialPrices={priceData}
          itemName={itemName}
          unit={unit}
          isMetal={isMetal}
        />
      </div>

      {/* Forecast Chart */}
      <div className="mb-6">
        <ForecastChart
          forecast={forecast30}
          historicalPrices={priceData}
          itemName={itemName}
          unit={unit}
          isMetal={isMetal}
        />
      </div>
    </>
  );
}

export default function CommodityPriceSection(props: CommodityPriceSectionProps) {
  const isMetal = props.category === 'metals';

  if (isMetal) {
    return (
      <MetalUnitSelector storedUnit={props.unit}>
        <PriceSectionContent {...props} isMetal={true} />
      </MetalUnitSelector>
    );
  }

  return <PriceSectionContent {...props} isMetal={false} />;
}

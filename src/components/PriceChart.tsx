'use client';

import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
  Legend,
} from 'recharts';
import { useMetalUnit } from './MetalUnitSelector';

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

interface PriceChartProps {
  slug: string;
  state: string;
  city?: string;
  initialPrices: PricePoint[];
  itemName: string;
  unit: string;
  isMetal?: boolean;
}

const RANGE_OPTIONS = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '6M', days: 180 },
  { label: '1Y', days: 365 },
];

export default function PriceChart({
  slug,
  state,
  city,
  initialPrices,
  itemName,
  unit,
  isMetal = false,
}: PriceChartProps) {
  const [range, setRange] = useState(30);
  const [prices, setPrices] = useState<PricePoint[]>(initialPrices);
  const [loading, setLoading] = useState(false);
  const metalUnit = useMetalUnit();

  // Apply unit conversion for metals
  const multiplier = isMetal ? metalUnit.multiplier : 1;
  const displayUnit = isMetal ? metalUnit.unitLabel : unit;

  const convertedPrices = useMemo(() => {
    if (multiplier === 1) return prices;
    return prices.map(p => ({ ...p, price: Math.round(p.price * multiplier * 100) / 100 }));
  }, [prices, multiplier]);

  async function loadRange(days: number) {
    setRange(days);
    setLoading(true);
    try {
      const cityParam = city ? `&city=${city}` : '';
      const res = await fetch(`/api/prices/${slug}?state=${state}&days=${days}${cityParam}`);
      const data = await res.json();
      setPrices(data.prices || []);
    } catch {
      // keep current data
    } finally {
      setLoading(false);
    }
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  const formatPrice = (value: number) => `₹${value.toLocaleString('en-IN')}`;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          📈 {itemName} Price History
        </h2>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.days}
              onClick={() => loadRange(opt.days)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                range === opt.days
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-gray-600 hover:text-teal-700 hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-container relative">
        {loading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded-lg">
            <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={convertedPrices} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={formatPrice}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              width={80}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                fontSize: '13px',
              }}
              labelFormatter={(label) => new Date(label).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
              formatter={(value: any) => [`₹${Number(value ?? 0).toLocaleString('en-IN')}`, `${itemName} (${displayUnit})`]}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#0f766e"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#0f766e' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Forecast Chart Component
export function ForecastChart({
  forecast,
  historicalPrices,
  itemName,
  unit,
  isMetal = false,
}: {
  forecast: ForecastPoint[];
  historicalPrices: PricePoint[];
  itemName: string;
  unit: string;
  isMetal?: boolean;
}) {
  const metalUnit = useMetalUnit();
  const multiplier = isMetal ? metalUnit.multiplier : 1;
  const displayUnit = isMetal ? metalUnit.unitLabel : unit;

  // Combine last 7 days of historical + forecast
  const lastHistorical = historicalPrices.slice(-7);

  const applyM = (v: number) => Math.round(v * multiplier * 100) / 100;

  const combinedData = useMemo(() => [
    ...lastHistorical.map((p) => ({
      date: p.date,
      historical: applyM(p.price),
      forecast: null as number | null,
      lower: null as number | null,
      upper: null as number | null,
    })),
    // Bridge point
    ...(lastHistorical.length > 0
      ? [
          {
            date: lastHistorical[lastHistorical.length - 1].date,
            historical: applyM(lastHistorical[lastHistorical.length - 1].price),
            forecast: applyM(lastHistorical[lastHistorical.length - 1].price),
            lower: applyM(lastHistorical[lastHistorical.length - 1].price),
            upper: applyM(lastHistorical[lastHistorical.length - 1].price),
          },
        ]
      : []),
    ...forecast.map((f) => ({
      date: f.date,
      historical: null as number | null,
      forecast: applyM(f.price),
      lower: applyM(f.lower),
      upper: applyM(f.upper),
    })),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [forecast, historicalPrices, multiplier]);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          🔮 Price Forecast
        </h2>
        <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
          Predicted · {forecast.length} days
        </span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={combinedData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              width={80}
              tickFormatter={(v) => `₹${v.toLocaleString('en-IN')}`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                fontSize: '13px',
              }}
              labelFormatter={(label) =>
                new Date(label).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              }
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any, name: any) => {
                if (value == null) return ['–', name ?? ''];
                const num = Number(value);
                const n = String(name ?? '');
                const label = n === 'historical' ? 'Actual' : n === 'forecast' ? 'Forecast' : n;
                return [`₹${num.toLocaleString('en-IN')}`, `${label} (${displayUnit})`];
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              formatter={(value: string) =>
                value === 'historical' ? 'Actual Price' : value === 'forecast' ? 'Forecasted Price' : value
              }
            />

            {/* Confidence interval band */}
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill="#99f6e4"
              fillOpacity={0.3}
              connectNulls={false}
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="none"
              fill="#ffffff"
              fillOpacity={1}
              connectNulls={false}
            />

            {/* Historical line */}
            <Line
              type="monotone"
              dataKey="historical"
              stroke="#0f766e"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />

            {/* Forecast line */}
            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <p className="text-xs text-gray-400 mt-3 flex items-start gap-1.5">
        <svg className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        Forecast for informational purposes only. Actual {itemName} prices may vary based on market conditions.
      </p>
    </div>
  );
}

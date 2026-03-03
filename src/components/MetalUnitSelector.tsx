'use client';

import { useState, createContext, useContext, useMemo } from 'react';

/**
 * Unit weight options for metals (in grams).
 * Prices are converted to the selected weight from the base stored unit.
 */
export const METAL_UNITS = [
  { label: '1g', grams: 1 },
  { label: '10g', grams: 10 },
  { label: '100g', grams: 100 },
  { label: '1kg', grams: 1000 },
] as const;

export type MetalUnit = (typeof METAL_UNITS)[number];

interface MetalUnitContextValue {
  selectedUnit: MetalUnit;
  /** Multiplier to convert from stored price to selected unit price */
  multiplier: number;
  /** Display label like "per 1g", "per 10g" */
  unitLabel: string;
}

const MetalUnitContext = createContext<MetalUnitContextValue>({
  selectedUnit: METAL_UNITS[1], // default 10g
  multiplier: 1,
  unitLabel: 'per 10g',
});

export function useMetalUnit() {
  return useContext(MetalUnitContext);
}

/**
 * Given the stored base unit string (e.g. "per 10g", "per kg"),
 * returns the number of grams that unit represents.
 */
function baseUnitToGrams(storedUnit: string): number {
  const u = storedUnit.toLowerCase().trim();
  if (u.includes('kg') || u.includes('1000g')) return 1000;
  if (u.includes('100g')) return 100;
  if (u.includes('10g')) return 10;
  if (u.includes('1g') || u === 'per g' || u === 'per gram') return 1;
  // default: assume per 10g (gold standard in India)
  return 10;
}

interface MetalUnitSelectorProps {
  storedUnit: string;       // The unit stored in DB (e.g. "per 10g", "per kg")
  children: React.ReactNode;
}

export function MetalUnitSelector({ storedUnit, children }: MetalUnitSelectorProps) {
  // For Gold stored as "per 10g" → default to 10g
  // For Silver/Copper stored as "per kg" → default to 1kg
  const baseGrams = baseUnitToGrams(storedUnit);
  const defaultUnit = METAL_UNITS.find(u => u.grams === baseGrams) || METAL_UNITS[1];
  const [selectedUnit, setSelectedUnit] = useState<MetalUnit>(defaultUnit);

  const multiplier = useMemo(() => {
    // multiplier = selectedGrams / baseGrams
    // e.g., Gold stored per 10g, user picks 1g → multiplier = 1/10 = 0.1
    // e.g., Silver stored per kg, user picks 100g → multiplier = 100/1000 = 0.1
    return selectedUnit.grams / baseGrams;
  }, [selectedUnit, baseGrams]);

  const unitLabel = `per ${selectedUnit.label}`;

  return (
    <MetalUnitContext.Provider value={{ selectedUnit, multiplier, unitLabel }}>
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Weight</span>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {METAL_UNITS.map((unit) => (
              <button
                key={unit.label}
                onClick={() => setSelectedUnit(unit)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  selectedUnit.label === unit.label
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-amber-700 hover:bg-white'
                }`}
              >
                {unit.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {children}
    </MetalUnitContext.Provider>
  );
}

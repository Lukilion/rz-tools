'use client';

import React, { useState } from 'react';
import { ArrowLeftRight, Lock } from 'lucide-react';

type UnitCategory =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'speed'
  | 'area'
  | 'storage';

interface UnitSpec {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const linear = (id: string, label: string, factor: number): UnitSpec => ({
  id,
  label,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

const CATEGORIES: Record<UnitCategory, { title: string; units: UnitSpec[] }> = {
  length: {
    title: 'Length',
    units: [
      linear('m', 'Meters (m)', 1),
      linear('km', 'Kilometers (km)', 1000),
      linear('cm', 'Centimeters (cm)', 0.01),
      linear('mm', 'Millimeters (mm)', 0.001),
      linear('mi', 'Miles (mi)', 1609.344),
      linear('yd', 'Yards (yd)', 0.9144),
      linear('ft', 'Feet (ft)', 0.3048),
      linear('in', 'Inches (in)', 0.0254),
    ],
  },
  weight: {
    title: 'Weight',
    units: [
      linear('kg', 'Kilograms (kg)', 1),
      linear('g', 'Grams (g)', 0.001),
      linear('mg', 'Milligrams (mg)', 0.000001),
      linear('t', 'Metric Tons (t)', 1000),
      linear('lb', 'Pounds (lb)', 0.45359237),
      linear('oz', 'Ounces (oz)', 0.028349523125),
    ],
  },
  temperature: {
    title: 'Temperature',
    units: [
      {
        id: 'c',
        label: 'Celsius (°C)',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        id: 'f',
        label: 'Fahrenheit (°F)',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      {
        id: 'k',
        label: 'Kelvin (K)',
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
    ],
  },
  speed: {
    title: 'Speed',
    units: [
      linear('mps', 'Meters / sec (m/s)', 1),
      linear('kmh', 'Kilometers / hr (km/h)', 1 / 3.6),
      linear('mph', 'Miles / hr (mph)', 0.44704),
      linear('kn', 'Knots (kn)', 0.514444),
    ],
  },
  area: {
    title: 'Area',
    units: [
      linear('sqm', 'Square Meters (m²)', 1),
      linear('sqkm', 'Square Kilometers (km²)', 1_000_000),
      linear('sqft', 'Square Feet (ft²)', 0.09290304),
      linear('sqyd', 'Square Yards (yd²)', 0.83612736),
      linear('acre', 'Acres', 4046.8564224),
      linear('ha', 'Hectares (ha)', 10_000),
    ],
  },
  storage: {
    title: 'Storage',
    units: [
      linear('b', 'Bytes (B)', 1),
      linear('kb', 'Kilobytes (KB)', 1024),
      linear('mb', 'Megabytes (MB)', 1024 ** 2),
      linear('gb', 'Gigabytes (GB)', 1024 ** 3),
      linear('tb', 'Terabytes (TB)', 1024 ** 4),
    ],
  },
};

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1e9 || (Math.abs(n) > 0 && Math.abs(n) < 1e-5)) {
    return n.toExponential(5);
  }
  return Number(n.toFixed(6)).toString();
}

export function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromId, setFromId] = useState<string>('m');
  const [toId, setToId] = useState<string>('ft');
  const [value, setValue] = useState<string>('1');

  const activeCategory = CATEGORIES[category];
  const fromUnit =
    activeCategory.units.find((u) => u.id === fromId) ?? activeCategory.units[0];
  const toUnit =
    activeCategory.units.find((u) => u.id === toId) ?? activeCategory.units[1];

  const handleCategorySwitch = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const units = CATEGORIES[nextCat].units;
    setFromId(units[0].id);
    setToId(units[1]?.id ?? units[0].id);
  };

  const num = Number(value);
  const safeNum = Number.isFinite(num) ? num : 0;
  const baseVal = fromUnit.toBase(safeNum);
  const converted = toUnit.fromBase(baseVal);

  const equivalents = activeCategory.units.map((u) => ({
    unit: u,
    val: u.fromBase(baseVal),
  }));

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div
        role="tablist"
        aria-label="Unit measurement categories"
        className="flex flex-wrap gap-2"
      >
        {(Object.keys(CATEGORIES) as UnitCategory[]).map((key) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={category === key}
            onClick={() => handleCategorySwitch(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              category === key
                ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                : 'border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {CATEGORIES[key].title}
          </button>
        ))}
      </div>

      {/* Converter Inputs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label htmlFor="unit-val" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
            Input Value
          </label>
          <input
            id="unit-val"
            type="number"
            inputMode="decimal"
            step="any"
            placeholder="e.g. 10"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="rz-input mt-1.5 text-lg font-semibold tabular-nums"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="unit-from" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
            From
          </label>
          <select
            id="unit-from"
            value={fromUnit.id}
            onChange={(e) => setFromId(e.target.value)}
            className="rz-input mt-1.5"
          >
            {activeCategory.units.map((u) => (
              <option key={u.id} value={u.id} className="bg-white dark:bg-[#1A1B1E]">
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:col-span-2">
          <button
            type="button"
            onClick={() => {
              setFromId(toUnit.id);
              setToId(fromUnit.id);
            }}
            className="btn-secondary w-full md:w-auto !px-4"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            Swap
          </button>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="unit-to" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
            To
          </label>
          <select
            id="unit-to"
            value={toUnit.id}
            onChange={(e) => setToId(e.target.value)}
            className="rz-input mt-1.5"
          >
            {activeCategory.units.map((u) => (
              <option key={u.id} value={u.id} className="bg-white dark:bg-[#1A1B1E]">
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Result Banner */}
      <div className="rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-black/25 p-6">
        <p className="text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
          {formatNumber(safeNum)} {fromUnit.label}
        </p>
        <p className="mt-2 text-3xl font-bold text-[#18191B] dark:text-white tabular-nums">
          {formatNumber(converted)}{' '}
          <span className="text-lg font-medium text-[#2E3035] dark:text-[#e1e4e6]">{toUnit.label}</span>
        </p>
      </div>

      {/* All Equivalents Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E4E5E7] dark:border-white/10 text-xs text-[#5F6268] dark:text-[#9da7b3]">
              <th className="px-4 py-3 font-medium">All {activeCategory.title} Units</th>
              <th className="px-4 py-3 text-right font-medium">Equivalent Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E5E7] dark:divide-white/8">
            {equivalents.map(({ unit, val }) => (
              <tr key={unit.id} className="hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                <td className="px-4 py-2.5 text-[#2E3035] dark:text-[#e1e4e6]">{unit.label}</td>
                <td className="px-4 py-2.5 text-right font-mono text-[#18191B] dark:text-white tabular-nums">
                  {formatNumber(val)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#e1e4e6]" aria-hidden="true" />
        Always free · Runs offline inside your browser with zero tracking.
      </p>
    </div>
  );
}

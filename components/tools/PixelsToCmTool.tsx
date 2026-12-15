'use client';

import React, { useState } from 'react';
import { Lock } from 'lucide-react';

type LengthUnit = 'px' | 'cm' | 'mm' | 'in' | 'pt' | 'rem';

const DPI_PRESETS = [72, 96, 150, 300] as const;

function toPixels(value: number, unit: LengthUnit, dpi: number, rootPx: number): number {
  switch (unit) {
    case 'px':
      return value;
    case 'in':
      return value * dpi;
    case 'cm':
      return (value / 2.54) * dpi;
    case 'mm':
      return (value / 25.4) * dpi;
    case 'pt':
      return (value / 72) * dpi;
    case 'rem':
      return value * rootPx;
  }
}

function fromPixels(px: number, unit: LengthUnit, dpi: number, rootPx: number): number {
  switch (unit) {
    case 'px':
      return px;
    case 'in':
      return px / dpi;
    case 'cm':
      return (px / dpi) * 2.54;
    case 'mm':
      return (px / dpi) * 25.4;
    case 'pt':
      return (px / dpi) * 72;
    case 'rem':
      return px / rootPx;
  }
}

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return Number(n.toFixed(4)).toString();
}

const UNITS: { id: LengthUnit; name: string; abbr: string }[] = [
  { id: 'px', name: 'Pixels', abbr: 'PX' },
  { id: 'cm', name: 'Centimeters', abbr: 'CM' },
  { id: 'mm', name: 'Millimeters', abbr: 'MM' },
  { id: 'in', name: 'Inches', abbr: 'IN' },
  { id: 'pt', name: 'Points', abbr: 'PT' },
  { id: 'rem', name: 'Root EM', abbr: 'REM' },
];

export function PixelsToCmTool() {
  const [dpi, setDpi] = useState<number>(96);
  const [rootFontSize, setRootFontSize] = useState<number>(16);
  const [activeUnit, setActiveUnit] = useState<LengthUnit>('px');
  const [rawValue, setRawValue] = useState<string>('300');

  const numeric = Number(rawValue);
  const safeVal = Number.isFinite(numeric) ? numeric : 0;
  const pxValue = toPixels(safeVal, activeUnit, dpi, Math.max(1, rootFontSize));

  const handleFieldChange = (unit: LengthUnit, nextStr: string) => {
    setActiveUnit(unit);
    setRawValue(nextStr);
  };

  return (
    <div className="space-y-6">
      {/* DPI & Root Font Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
            Resolution Preset (DPI / PPI)
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {DPI_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDpi(preset)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  dpi === preset
                    ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                    : 'border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {preset} DPI
              </button>
            ))}
          </div>
        </div>

        <div className="w-40">
          <label htmlFor="root-px" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
            Root Font Size (REM)
          </label>
          <input
            id="root-px"
            type="number"
            min={8}
            max={64}
            placeholder="e.g. 16"
            value={rootFontSize}
            onChange={(e) => setRootFontSize(Math.max(1, Number(e.target.value) || 16))}
            className="rz-input mt-1.5 tabular-nums"
          />
        </div>
      </div>

      {/* Synchronized 6-Unit Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {UNITS.map((u) => {
          const isEdited = activeUnit === u.id;
          const displayVal = isEdited
            ? rawValue
            : fmt(fromPixels(pxValue, u.id, dpi, Math.max(1, rootFontSize)));
          return (
            <div
              key={u.id}
              className={`rounded-2xl border p-4 transition-colors ${
                isEdited
                  ? 'border-[#222325] dark:border-white/45 bg-[#EFEFF2] dark:bg-white/[0.09]'
                  : 'border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20'
              }`}
            >
              <label
                htmlFor={`px-field-${u.id}`}
                className="flex items-center justify-between text-xs text-[#5F6268] dark:text-[#9da7b3]"
              >
                <span>{u.name}</span>
                <span className="font-mono font-semibold text-[#18191B] dark:text-white">{u.abbr}</span>
              </label>
              <input
                id={`px-field-${u.id}`}
                type="number"
                inputMode="decimal"
                step="any"
                placeholder={`Enter ${u.abbr}`}
                value={displayVal}
                onChange={(e) => handleFieldChange(u.id, e.target.value)}
                className="rz-input mt-2 font-mono text-lg font-semibold tabular-nums"
              />
            </div>
          );
        })}
      </div>

      {/* Quick Print Reference */}
      <div className="overflow-x-auto rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20">
        <table className="w-full text-left text-sm tabular-nums">
          <thead>
            <tr className="border-b border-[#E4E5E7] dark:border-white/10 text-xs text-[#5F6268] dark:text-[#9da7b3]">
              <th className="px-4 py-3 font-medium">Pixels (PX)</th>
              <th className="px-4 py-3 text-right font-medium">CM ({dpi} DPI)</th>
              <th className="px-4 py-3 text-right font-medium">MM</th>
              <th className="px-4 py-3 text-right font-medium">Inches</th>
              <th className="px-4 py-3 text-right font-medium">REM ({rootFontSize}px)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E5E7] dark:divide-white/8 font-mono text-xs">
            {[16, 100, 300, 1080, 1920, 2480].map((px) => (
              <tr key={px} className="hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                <td className="px-4 py-2.5 text-[#18191B] dark:text-white">{px} px</td>
                <td className="px-4 py-2.5 text-right text-[#2E3035] dark:text-[#e1e4e6]">
                  {fmt(fromPixels(px, 'cm', dpi, rootFontSize))} cm
                </td>
                <td className="px-4 py-2.5 text-right text-[#2E3035] dark:text-[#e1e4e6]">
                  {fmt(fromPixels(px, 'mm', dpi, rootFontSize))} mm
                </td>
                <td className="px-4 py-2.5 text-right text-[#2E3035] dark:text-[#e1e4e6]">
                  {fmt(fromPixels(px, 'in', dpi, rootFontSize))} in
                </td>
                <td className="px-4 py-2.5 text-right text-[#2E3035] dark:text-[#e1e4e6]">
                  {fmt(fromPixels(px, 'rem', dpi, rootFontSize))} rem
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#e1e4e6]" aria-hidden="true" />
        Always free · Bidirectional print &amp; CSS conversions computed locally.
      </p>
    </div>
  );
}

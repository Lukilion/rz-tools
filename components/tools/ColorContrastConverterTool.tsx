'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Lock } from 'lucide-react';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [53, 60, 71];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return [0, 0, 0, 100];
  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);
  return [
    Math.round(c * 100),
    Math.round(m * 100),
    Math.round(y * 100),
    Math.round(k * 100),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((ch) => {
    const s = ch / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function ColorContrastConverterTool() {
  const [colorHex, setColorHex] = useState<string>('#1A1B1E');
  const [fgHex, setFgHex] = useState<string>('#FFFFFF');
  const [bgHex, setBgHex] = useState<string>('#0E0F12');
  const [gradStart, setGradStart] = useState<string>('#0E0F12');
  const [gradMid, setGradMid] = useState<string>('#1A1B1E');
  const [gradEnd, setGradEnd] = useState<string>('#2A2C30');
  const [gradAngle, setGradAngle] = useState<number>(135);
  const [gradType, setGradType] = useState<'linear' | 'radial'>('linear');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const normalizedHex = /^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(colorHex)
    ? colorHex.startsWith('#')
      ? colorHex
      : `#${colorHex}`
    : '#353c47';

  const [r, g, b] = useMemo(() => hexToRgb(normalizedHex), [normalizedHex]);
  const [h, s, l] = useMemo(() => rgbToHsl(r, g, b), [r, g, b]);
  const [c, m, y, k] = useMemo(() => rgbToCmyk(r, g, b), [r, g, b]);
  const ratio = useMemo(() => contrastRatio(fgHex, bgHex), [fgHex, bgHex]);

  const gradientCss =
    gradType === 'linear'
      ? `linear-gradient(${gradAngle}deg, ${gradStart} 0%, ${gradMid} 50%, ${gradEnd} 100%)`
      : `radial-gradient(circle, ${gradStart} 0%, ${gradMid} 50%, ${gradEnd} 100%)`;

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const colorFormats = [
    { key: 'hex', label: 'HEX', value: normalizedHex.toUpperCase() },
    { key: 'rgb', label: 'RGB', value: `rgb(${r}, ${g}, ${b})` },
    { key: 'hsl', label: 'HSL', value: `hsl(${h}, ${s}%, ${l}%)` },
    { key: 'cmyk', label: 'CMYK', value: `cmyk(${c}%, ${m}%, ${y}%, ${k}%)` },
  ];

  const wcagChecks = [
    { label: 'WCAG AA Normal Text (≥ 4.5:1)', pass: ratio >= 4.5 },
    { label: 'WCAG AA Large Text & UI (≥ 3.0:1)', pass: ratio >= 3.0 },
    { label: 'WCAG AAA Normal Text (≥ 7.0:1)', pass: ratio >= 7.0 },
    { label: 'WCAG AAA Large Text (≥ 4.5:1)', pass: ratio >= 4.5 },
  ];

  return (
    <div className="space-y-8">
      {/* 1. HEX / RGB / HSL / CMYK Converter */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-[#18191B] dark:text-white">
          1. Color Space Converter (HEX · RGB · HSL · CMYK)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
          <div className="flex items-center gap-3 md:col-span-4">
            <input
              type="color"
              aria-label="Pick source color"
              value={normalizedHex.length === 7 ? normalizedHex : '#353c47'}
              onChange={(e) => setColorHex(e.target.value)}
              className="h-12 w-14 cursor-pointer rounded-xl border border-[#D0D2D6] dark:border-white/20 bg-transparent shrink-0"
            />
            <input
              type="text"
              aria-label="HEX color code"
              value={colorHex}
              onChange={(e) => setColorHex(e.target.value)}
              className="rz-input font-mono uppercase"
              placeholder="#353C47"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
            {colorFormats.map((fmt) => (
              <div
                key={fmt.key}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-[#5F6268] dark:text-[#9da7b3]">{fmt.label}</p>
                  <p className="truncate font-mono text-xs font-medium text-[#18191B] dark:text-white tabular-nums">
                    {fmt.value}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(fmt.key, fmt.value)}
                  aria-label={`Copy ${fmt.label}`}
                  className="rounded-lg p-1.5 text-[#5F6268] dark:text-[#9da7b3] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white cursor-pointer"
                >
                  {copiedKey === fmt.key ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. WCAG AA/AAA Contrast Checker */}
      <section className="space-y-4 border-t border-[#E4E5E7] dark:border-white/12 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#18191B] dark:text-white">
            2. WCAG 2.1 Contrast Checker
          </h2>
          <button
            type="button"
            onClick={() => {
              setFgHex(bgHex);
              setBgHex(fgHex);
            }}
            className="btn-secondary !px-3.5 !py-1.5 !text-xs"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap Colors
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="wcag-fg" className="block text-xs text-[#2E3035] dark:text-[#e1e4e6]">
                  Text Color
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="wcag-fg"
                    type="color"
                    value={fgHex}
                    onChange={(e) => setFgHex(e.target.value)}
                    className="h-10 w-10 cursor-pointer rounded border border-[#D0D2D6] dark:border-white/20 bg-transparent"
                  />
                  <input
                    type="text"
                    aria-label="Foreground hex value"
                    placeholder="#FFFFFF"
                    value={fgHex}
                    onChange={(e) => setFgHex(e.target.value)}
                    className="rz-input font-mono text-xs uppercase"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="wcag-bg" className="block text-xs text-[#2E3035] dark:text-[#e1e4e6]">
                  Background
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="wcag-bg"
                    type="color"
                    value={bgHex}
                    onChange={(e) => setBgHex(e.target.value)}
                    className="h-10 w-10 cursor-pointer rounded border border-[#D0D2D6] dark:border-white/20 bg-transparent"
                  />
                  <input
                    type="text"
                    aria-label="Background hex value"
                    placeholder="#0E0F12"
                    value={bgHex}
                    onChange={(e) => setBgHex(e.target.value)}
                    className="rz-input font-mono text-xs uppercase"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#EFEFF2] dark:bg-black/25 p-4">
              <p className="text-xs text-[#5F6268] dark:text-[#9da7b3]">Contrast Ratio</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#18191B] dark:text-white tabular-nums">
                {ratio.toFixed(2)} : 1
              </p>
              <ul className="mt-3 space-y-1.5 text-xs">
                {wcagChecks.map((chk) => (
                  <li key={chk.label} className="flex items-center justify-between">
                    <span className="text-[#2E3035] dark:text-[#e1e4e6]">{chk.label}</span>
                    <span
                      className={`font-semibold ${
                        chk.pass ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {chk.pass ? 'PASS' : 'FAIL'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="flex flex-col justify-center rounded-2xl border border-[#D8DAE0] dark:border-white/15 p-6 lg:col-span-7"
            style={{ backgroundColor: bgHex, color: fgHex }}
          >
            <p className="font-editorial text-lg italic opacity-90">
              Live Typography Specimen
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              Large Heading Contrast Specimen (24px)
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              Standard body copy should meet at least 4.5:1 contrast for WCAG AA
              compliance so freelance clients, readers, and keyboard users enjoy
              effortless legibility across every screen.
            </p>
          </div>
        </div>
      </section>

      {/* 3. CSS Gradient Builder */}
      <section className="space-y-4 border-t border-[#E4E5E7] dark:border-white/12 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#18191B] dark:text-white">
            3. CSS Gradient Builder
          </h2>
          <div className="inline-flex rounded-full border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 p-1">
            {(['linear', 'radial'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setGradType(t)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                  gradType === t
                    ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                    : 'text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div
          className="h-32 w-full rounded-2xl border border-[#D8DAE0] dark:border-white/15 shadow-inner"
          style={{ background: gradientCss }}
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="g-start" className="block text-xs text-[#2E3035] dark:text-[#e1e4e6]">
              Start Stop
            </label>
            <input
              id="g-start"
              type="color"
              value={gradStart}
              onChange={(e) => setGradStart(e.target.value)}
              className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#D0D2D6] dark:border-white/20 bg-transparent"
            />
          </div>
          <div>
            <label htmlFor="g-mid" className="block text-xs text-[#2E3035] dark:text-[#e1e4e6]">
              Middle Stop
            </label>
            <input
              id="g-mid"
              type="color"
              value={gradMid}
              onChange={(e) => setGradMid(e.target.value)}
              className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#D0D2D6] dark:border-white/20 bg-transparent"
            />
          </div>
          <div>
            <label htmlFor="g-end" className="block text-xs text-[#2E3035] dark:text-[#e1e4e6]">
              End Stop
            </label>
            <input
              id="g-end"
              type="color"
              value={gradEnd}
              onChange={(e) => setGradEnd(e.target.value)}
              className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#D0D2D6] dark:border-white/20 bg-transparent"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="g-angle" className="text-[#2E3035] dark:text-[#e1e4e6]">Angle</label>
              <span className="tabular-nums text-[#18191B] dark:text-white">{gradAngle}°</span>
            </div>
            <input
              id="g-angle"
              type="range"
              min={0}
              max={360}
              disabled={gradType === 'radial'}
              value={gradAngle}
              onChange={(e) => setGradAngle(Number(e.target.value))}
              className="mt-3 w-full accent-white cursor-pointer disabled:opacity-40"
            />
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E4E5E7] dark:border-white/12 bg-[#EFEFF2] dark:bg-black/25 p-4 sm:flex-row sm:items-center">
          <code className="break-all font-mono text-xs text-[#2E3035] dark:text-[#e1e4e6]">
            background: {gradientCss};
          </code>
          <button
            type="button"
            onClick={() => copyText('gradient', `background: ${gradientCss};`)}
            className="btn-secondary !px-3.5 !py-1.5 !text-xs"
          >
            {copiedKey === 'gradient' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                Copied CSS
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy CSS
              </>
            )}
          </button>
        </div>
      </section>

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#e1e4e6]" aria-hidden="true" />
        Always free · Color math and WCAG luminance checks compute locally in real time.
      </p>
    </div>
  );
}

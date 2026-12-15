'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Lock, RefreshCw } from 'lucide-react';

type UtilityTab = 'words' | 'json' | 'password' | 'serp';

function generateCryptoPassword(
  length: number,
  options: { upper: boolean; lower: boolean; digits: boolean; symbols: boolean }
): string {
  const pools: string[] = [];
  if (options.upper) pools.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
  if (options.lower) pools.push('abcdefghijkmnopqrstuvwxyz');
  if (options.digits) pools.push('23456789');
  if (options.symbols) pools.push('!@#$%^&*()-_=+[]{}');
  const charset = pools.join('') || 'abcdefghijkmnopqrstuvwxyz23456789';

  const arr = new Uint32Array(length);
  window.crypto.getRandomValues(arr);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += charset[arr[i] % charset.length];
  }
  return out;
}

export function DevSeoUtilitiesTool() {
  const [tab, setTab] = useState<UtilityTab>('words');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Word Counter
  const [prose, setProse] = useState<string>(
    'Reliablz Tools runs entirely inside your browser so your client assets, contracts, and copy never touch a remote server.'
  );

  // JSON Formatter
  const [jsonInput, setJsonInput] = useState<string>(
    '{"brand":"Reliablz","domain":"tools.reliablzz.com","privacy":"client-side","toolsCount":21}'
  );
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Password Generator
  const [pwLength, setPwLength] = useState<number>(20);
  const [pwOpts, setPwOpts] = useState({
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
  });
  const [password, setPassword] = useState<string>('');

  // SERP Preview
  const [serpTitle, setSerpTitle] = useState<string>(
    'Reliablz Tools — Private Browser Image & PDF Suite'
  );
  const [serpUrl, setSerpUrl] = useState<string>(
    'https://tools.reliablzz.com/tools/compress-image'
  );
  const [serpDesc, setSerpDesc] = useState<string>(
    'Compress JPG, PNG, and WebP images right in your browser with instant before/after savings. Zero uploads, private by default.'
  );
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');

  const wordStats = useMemo(() => {
    const trimmed = prose.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const chars = prose.length;
    const charsNoSpace = prose.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readMinutes = words > 0 ? Math.max(1, Math.ceil(words / 225)) : 0;
    return { words, chars, charsNoSpace, sentences, paragraphs, readMinutes };
  }, [prose]);

  const formatJson = (spaces: number) => {
    try {
      const parsed: unknown = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, spaces));
      setJsonError(null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON syntax.');
    }
  };

  const handleGeneratePassword = () => {
    if (typeof window === 'undefined' || !window.crypto) return;
    setPassword(generateCryptoPassword(pwLength, pwOpts));
  };

  const poolSize =
    (pwOpts.upper ? 24 : 0) +
    (pwOpts.lower ? 25 : 0) +
    (pwOpts.digits ? 8 : 0) +
    (pwOpts.symbols ? 18 : 0);
  const entropyBits = Math.round(pwLength * Math.log2(Math.max(2, poolSize)));

  const copy = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Sub-tool Tab Selector */}
      <div
        role="tablist"
        aria-label="Developer and SEO utilities"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            ['words', 'Word Counter'],
            ['json', 'JSON Formatter'],
            ['password', 'Password Generator'],
            ['serp', 'Google SERP Preview'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              if (id === 'password' && !password) {
                setPassword(generateCryptoPassword(pwLength, pwOpts));
              }
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              tab === id
                ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                : 'border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. WORD COUNTER */}
      {tab === 'words' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            {[
              ['Words', wordStats.words],
              ['Characters', wordStats.chars],
              ['No Spaces', wordStats.charsNoSpace],
              ['Sentences', wordStats.sentences],
              ['Paragraphs', wordStats.paragraphs],
              ['Read Time', `${wordStats.readMinutes} min`],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-[#E4E5E7] dark:border-white/12 bg-[#EFEFF2] dark:bg-black/25 p-3.5 text-center"
              >
                <p className="font-mono text-xl font-bold text-[#18191B] dark:text-white tabular-nums">
                  {val}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5F6268] dark:text-[#9da7b3]">{label}</p>
              </div>
            ))}
          </div>
          <label htmlFor="wc-input" className="sr-only">
            Text to analyze
          </label>
          <textarea
            id="wc-input"
            rows={8}
            value={prose}
            onChange={(e) => setProse(e.target.value)}
            placeholder="Paste or type your copy here…"
            className="rz-input leading-relaxed"
          />
        </div>
      )}

      {/* 2. JSON FORMATTER */}
      {tab === 'json' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => formatJson(2)}
              className="btn-primary !py-2 !text-xs"
            >
              Format (2 Spaces)
            </button>
            <button
              type="button"
              onClick={() => formatJson(0)}
              className="btn-secondary !py-2 !text-xs"
            >
              Minify
            </button>
            <button
              type="button"
              onClick={() => copy('json', jsonInput)}
              className="btn-secondary !py-2 !text-xs"
            >
              {copiedKey === 'json' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy JSON
                </>
              )}
            </button>
          </div>

          <label htmlFor="json-editor" className="sr-only">
            JSON input
          </label>
          <textarea
            id="json-editor"
            rows={10}
            value={jsonInput}
            onChange={(e) => {
              setJsonInput(e.target.value);
              setJsonError(null);
            }}
            placeholder='Paste JSON here — e.g. {"name": "Reliablz", "active": true}'
            spellCheck={false}
            className="rz-input font-mono text-xs leading-relaxed"
          />

          {jsonError ? (
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              Syntax error: {jsonError}
            </p>
          ) : (
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Valid JSON ready to format or copy.
            </p>
          )}
        </div>
      )}

      {/* 3. WEB CRYPTO PASSWORD GENERATOR */}
      {tab === 'password' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#E8E9ED] dark:bg-black/30 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="break-all font-mono text-lg font-semibold text-[#18191B] dark:text-white">
              {password || 'Click Generate to create a secure password'}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="btn-primary !px-4 !py-2 !text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Generate
              </button>
              <button
                type="button"
                disabled={!password}
                onClick={() => copy('pw', password)}
                className="btn-secondary !px-4 !py-2 !text-xs"
              >
                {copiedKey === 'pw' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="pw-len" className="font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                  Password Length
                </label>
                <span className="font-mono text-[#18191B] dark:text-white tabular-nums">
                  {pwLength} chars · ~{entropyBits} bits entropy
                </span>
              </div>
              <input
                id="pw-len"
                type="range"
                min={8}
                max={64}
                value={pwLength}
                onChange={(e) => {
                  const len = Number(e.target.value);
                  setPwLength(len);
                  setPassword(generateCryptoPassword(len, pwOpts));
                }}
                className="mt-3 w-full accent-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs text-[#2E3035] dark:text-[#e1e4e6]">
              {(
                [
                  ['upper', 'Uppercase (A–Z)'],
                  ['lower', 'Lowercase (a–z)'],
                  ['digits', 'Numbers (0–9)'],
                  ['symbols', 'Symbols (!@#$)'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 rounded-xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 px-3 py-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={pwOpts[key]}
                    onChange={(e) => {
                      const next = { ...pwOpts, [key]: e.target.checked };
                      setPwOpts(next);
                      setPassword(generateCryptoPassword(pwLength, next));
                    }}
                    className="h-4 w-4 accent-white"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. GOOGLE SERP PREVIEW */}
      {tab === 'serp' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="serp-title" className="font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                  SEO Title Tag
                </label>
                <span
                  className={`tabular-nums ${
                    serpTitle.length > 60 ? 'text-amber-800 dark:text-amber-300' : 'text-[#5F6268] dark:text-[#9da7b3]'
                  }`}
                >
                  {serpTitle.length} / 60 chars
                </span>
              </div>
              <input
                id="serp-title"
                type="text"
                placeholder="e.g. Reliablz Tools — Free Browser Image & PDF Converters"
                value={serpTitle}
                onChange={(e) => setSerpTitle(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>

            <div>
              <label htmlFor="serp-url" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Canonical URL
              </label>
              <input
                id="serp-url"
                type="text"
                placeholder="e.g. https://tools.reliablzz.com/tools/compress-image"
                value={serpUrl}
                onChange={(e) => setSerpUrl(e.target.value)}
                className="rz-input mt-1.5 font-mono text-xs"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="serp-desc" className="font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                  Meta Description
                </label>
                <span
                  className={`tabular-nums ${
                    serpDesc.length > 160 ? 'text-amber-800 dark:text-amber-300' : 'text-[#5F6268] dark:text-[#9da7b3]'
                  }`}
                >
                  {serpDesc.length} / 160 chars
                </span>
              </div>
              <textarea
                id="serp-desc"
                rows={3}
                placeholder="Write a concise 140–160 character summary for Google search snippets…"
                value={serpDesc}
                onChange={(e) => setSerpDesc(e.target.value)}
                className="rz-input mt-1.5 resize-none text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#18191B] dark:text-white">Google Search Preview</span>
            <div className="inline-flex rounded-full border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 p-1">
              {(['desktop', 'mobile'] as const).map((dev) => (
                <button
                  key={dev}
                  type="button"
                  onClick={() => setSerpDevice(dev)}
                  className={`rounded-full px-3 py-1 text-xs capitalize cursor-pointer ${
                    serpDevice === dev
                      ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                      : 'text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white'
                  }`}
                >
                  {dev}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`rounded-2xl bg-white p-5 text-left shadow-md ${
              serpDevice === 'mobile' ? 'max-w-sm' : 'max-w-2xl'
            }`}
          >
            <p className="truncate text-xs text-slate-600">{serpUrl || 'https://example.com'}</p>
            <p className="mt-1 text-lg font-medium leading-snug text-[#1a0dab]">
              {serpTitle.slice(0, 65)}
              {serpTitle.length > 65 ? '…' : ''}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">
              {serpDesc.slice(0, 165)}
              {serpDesc.length > 165 ? '…' : ''}
            </p>
          </div>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#e1e4e6]" aria-hidden="true" />
        Always free · Text, JSON, and Web Crypto passwords never leave your browser tab.
      </p>
    </div>
  );
}

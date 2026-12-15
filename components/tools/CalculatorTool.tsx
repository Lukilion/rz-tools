'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Delete, Keyboard, Lock } from 'lucide-react';

type CalcMode = 'standard' | 'scientific' | 'margin';

/**
 * Safe recursive-descent math expression evaluator (no eval / no Function).
 * Supports +, -, *, /, ^, parentheses, unary minus, %, and scientific constants/functions.
 */
function evaluateSafeExpression(expr: string, angleUnit: 'DEG' | 'RAD'): number {
  const tokens: string[] = [];
  let i = 0;
  const s = expr
    .replace(/[×xX]/g, '*')
    .replace(/÷/g, '/')
    .replace(/\s+/g, '');

  while (i < s.length) {
    const ch = s[i];
    if ('+-*/^()%'.includes(ch)) {
      tokens.push(ch);
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < s.length && /[0-9.]/.test(s[i])) {
        num += s[i++];
      }
      tokens.push(num);
    } else if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        ident += s[i++];
      }
      tokens.push(ident.toLowerCase());
    } else {
      throw new Error(`Unexpected character "${ch}"`);
    }
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpression(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parsePower();
      if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        val /= right;
      } else {
        val *= right;
      }
    }
    return val;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek() === '%') {
      consume();
      val = val / 100;
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (tok === undefined) throw new Error('Incomplete expression');

    if (tok === '(') {
      consume();
      const val = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      consume();
      return val;
    }

    if (/^[0-9.]+$/.test(tok)) {
      consume();
      const parsed = Number(tok);
      if (!Number.isFinite(parsed)) throw new Error('Invalid number');
      return parsed;
    }

    if (tok === 'pi') {
      consume();
      return Math.PI;
    }
    if (tok === 'e') {
      consume();
      return Math.E;
    }

    if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'abs'].includes(tok)) {
      consume();
      if (peek() !== '(') throw new Error(`Expected "(" after ${tok}`);
      consume();
      const arg = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      consume();
      const rad = angleUnit === 'DEG' ? (arg * Math.PI) / 180 : arg;
      switch (tok) {
        case 'sin':
          return Math.sin(rad);
        case 'cos':
          return Math.cos(rad);
        case 'tan':
          return Math.tan(rad);
        case 'log':
          if (arg <= 0) throw new Error('Logarithm domain error');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('Natural log domain error');
          return Math.log(arg);
        case 'sqrt':
          if (arg < 0) throw new Error('Negative square root');
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
      }
    }

    throw new Error(`Unknown token "${tok}"`);
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error(`Unexpected token "${tokens[pos]}"`);
  }
  if (!Number.isFinite(result)) {
    throw new Error('Result is out of range');
  }
  return result;
}

export function CalculatorTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<CalcMode>('standard');
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('0');
  const [error, setError] = useState<string | null>(null);
  const [angleUnit, setAngleUnit] = useState<'DEG' | 'RAD'>('DEG');
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);

  // Percentage & Margin states
  const [cost, setCost] = useState<string>('450');
  const [revenue, setRevenue] = useState<string>('750');
  const [pctOfA, setPctOfA] = useState<string>('15');
  const [pctOfB, setPctOfB] = useState<string>('1200');
  const [feeGross, setFeeGross] = useState<string>('1000');
  const [feeRate, setFeeRate] = useState<string>('10');

  const focusExpressionInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const end = el.value.length;
    try {
      el.setSelectionRange(end, end);
    } catch {
      // Ignore selection range errors on unsupported input types
    }
  }, []);

  const append = useCallback((token: string) => {
    setError(null);
    setExpression((prev) => prev + token);
  }, []);

  const handleEvaluate = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const value = evaluateSafeExpression(expression, angleUnit);
      const formatted = Number(value.toPrecision(12)).toString();
      setResult(formatted);
      setError(null);
      setHistory((prev) => [{ expr: expression, res: formatted }, ...prev].slice(0, 8));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid expression');
    }
  }, [angleUnit, expression]);

  // Auto-focus the calculator input immediately when opened or when switching back to Standard/Scientific
  useEffect(() => {
    if (mode !== 'margin') {
      const timer = window.setTimeout(() => {
        focusExpressionInput();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [mode, focusExpressionInput]);

  // Global keyboard listener so desktop & external mobile keyboards always work even if focus moved
  useEffect(() => {
    if (mode === 'margin') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      // If user is typing inside the calculator input itself, let native input handle characters
      if (target === inputRef.current) {
        if (e.key === 'Enter' || e.key === '=') {
          e.preventDefault();
          handleEvaluate();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setExpression('');
          setResult('0');
          setError(null);
        }
        return;
      }

      // Skip if user is focused on another text field (e.g., navbar search)
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (/^[0-9+\-*/().%^]$/.test(e.key)) {
        e.preventDefault();
        append(e.key);
        focusExpressionInput();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setError(null);
        setExpression((prev) => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setExpression('');
        setResult('0');
        setError(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, append, handleEvaluate, focusExpressionInput]);

  const numCost = Number(cost) || 0;
  const numRev = Number(revenue) || 0;
  const profit = numRev - numCost;
  const marginPct = numRev > 0 ? (profit / numRev) * 100 : 0;
  const markupPct = numCost > 0 ? (profit / numCost) * 100 : 0;

  const pctValue = ((Number(pctOfA) || 0) / 100) * (Number(pctOfB) || 0);
  const grossAmt = Number(feeGross) || 0;
  const feePct = Number(feeRate) || 0;
  const feeCut = grossAmt * (feePct / 100);
  const netPayout = grossAmt - feeCut;

  const standardKeys = [
    'C', '(', ')', '/',
    '7', '8', '9', '*',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '%', '=',
  ];

  const sciKeys = [
    'sin(', 'cos(', 'tan(', 'sqrt(',
    'log(', 'ln(', 'pi', 'e',
    '^', 'abs(',
  ];

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Calculator modes"
          className="inline-flex flex-wrap rounded-full border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-1"
        >
          {(
            [
              ['standard', 'Standard'],
              ['scientific', 'Scientific'],
              ['margin', 'Percentage & Margin'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                mode === id
                  ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                  : 'text-[#2E3035] dark:text-[#E5E7EB] hover:text-[#18191B] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode !== 'margin' && (
          <button
            type="button"
            onClick={focusExpressionInput}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] px-3 py-1.5 text-xs text-[#5F6268] dark:text-[#95979D] hover:text-[#18191B] dark:hover:text-white cursor-pointer"
          >
            <Keyboard className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
            Keyboard &amp; Mobile Keypad Active
          </button>
        )}
      </div>

      {mode !== 'margin' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {/* Display */}
            <div
              onClick={focusExpressionInput}
              className="cursor-text rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-5"
            >
              <div className="flex items-center justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <span>Expression (start typing on your keyboard)</span>
                {mode === 'scientific' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAngleUnit((prev) => (prev === 'DEG' ? 'RAD' : 'DEG'));
                    }}
                    className="rounded-md border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] px-2 py-0.5 font-mono text-[11px] text-[#18191B] dark:text-white cursor-pointer"
                  >
                    {angleUnit}
                  </button>
                )}
              </div>

              <input
                ref={inputRef}
                type="text"
                autoFocus
                inputMode={mode === 'standard' ? 'decimal' : 'text'}
                enterKeyHint="done"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Calculator expression"
                value={expression}
                onChange={(e) => {
                  setError(null);
                  setExpression(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === '=') {
                    e.preventDefault();
                    handleEvaluate();
                  }
                }}
                placeholder="Type numbers or math — e.g. (240 * 1.15) + 50"
                className="mt-2 w-full bg-transparent font-mono text-lg text-[#18191B] dark:text-white placeholder-[#7A7D85] dark:placeholder-[#62646A] focus:outline-none"
              />

              <div className="mt-3 flex items-baseline justify-between border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-3">
                <span className="text-xs text-[#5F6268] dark:text-[#95979D]">Result</span>
                <p
                  aria-live="polite"
                  className="font-mono text-3xl font-bold text-[#18191B] dark:text-white tabular-nums"
                >
                  {error ? <span className="text-sm text-amber-900 dark:text-amber-200">{error}</span> : result}
                </p>
              </div>
            </div>

            {/* Scientific Row */}
            {mode === 'scientific' && (
              <div className="grid grid-cols-5 gap-2">
                {sciKeys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => append(k)}
                    className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] py-2.5 font-mono text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white cursor-pointer"
                  >
                    {k}
                  </button>
                ))}
              </div>
            )}

            {/* Main Keypad */}
            <div className="grid grid-cols-4 gap-2.5">
              {standardKeys.map((key) => {
                const isEquals = key === '=';
                const isOp = ['/', '*', '-', '+', 'C', '(', ')', '%'].includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      if (key === 'C') {
                        setExpression('');
                        setResult('0');
                        setError(null);
                      } else if (key === '=') {
                        handleEvaluate();
                      } else {
                        append(key);
                      }
                    }}
                    className={`rounded-xl py-3.5 font-mono text-base font-semibold transition-colors cursor-pointer ${
                      isEquals
                        ? 'bg-[#222325] text-white hover:bg-[#34363A] dark:bg-white dark:text-[#0E0F12] dark:hover:bg-[#F3F4F6]'
                        : isOp
                          ? 'border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#EFEFF2] dark:bg-white/[0.08] text-[#18191B] dark:text-white hover:bg-black/[0.1] dark:hover:bg-white/[0.15]'
                          : 'border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] text-[#2E3035] dark:text-[#E5E7EB] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setExpression((prev) => prev.slice(0, -1))}
                className="btn-secondary !px-4 !py-1.5 !text-xs"
              >
                <Delete className="h-3.5 w-3.5" aria-hidden="true" />
                Backspace
              </button>
            </div>
          </div>

          {/* History Tape */}
          <div className="rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-4 lg:col-span-4">
            <h2 className="text-xs font-semibold text-[#18191B] dark:text-white">Recent Calculations</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-xs text-[#5F6268] dark:text-[#95979D]">
                Press Enter or = to evaluate. Your recent equations appear here for one-click recall.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {history.map((item, idx) => (
                  <li
                    key={`${item.expr}-${idx}`}
                    className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpression(item.expr);
                        setResult(item.res);
                        focusExpressionInput();
                      }}
                      className="w-full text-left cursor-pointer"
                    >
                      <p className="truncate font-mono text-xs text-[#5F6268] dark:text-[#95979D]">
                        {item.expr}
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-[#18191B] dark:text-white tabular-nums">
                        = {item.res}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        /* Percentage & Freelance Margin Mode */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Gross Margin & Markup */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-5">
            <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">Profit Margin &amp; Markup</h2>
            <div>
              <label htmlFor="m-cost" className="block text-xs text-[#2E3035] dark:text-[#E5E7EB]">
                Cost / Expense ($)
              </label>
              <input
                id="m-cost"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 450"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="rz-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="m-rev" className="block text-xs text-[#2E3035] dark:text-[#E5E7EB]">
                Selling Price / Revenue ($)
              </label>
              <input
                id="m-rev"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 750"
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                className="rz-input mt-1 tabular-nums"
              />
            </div>
            <div className="space-y-1.5 border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-3 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5F6268] dark:text-[#95979D]">Gross Profit</span>
                <span className="font-semibold text-[#18191B] dark:text-white">${profit.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5F6268] dark:text-[#95979D]">Profit Margin</span>
                <span className="font-semibold text-[#18191B] dark:text-white">{marginPct.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5F6268] dark:text-[#95979D]">Markup</span>
                <span className="font-semibold text-[#18191B] dark:text-white">{markupPct.toFixed(2)}%</span>
              </div>
            </div>
          </div>

          {/* Percentage of Number */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-5">
            <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">Percentage of Number</h2>
            <div>
              <label htmlFor="p-a" className="block text-xs text-[#2E3035] dark:text-[#E5E7EB]">
                Percentage (%)
              </label>
              <input
                id="p-a"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 15"
                value={pctOfA}
                onChange={(e) => setPctOfA(e.target.value)}
                className="rz-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="p-b" className="block text-xs text-[#2E3035] dark:text-[#E5E7EB]">
                Of Value
              </label>
              <input
                id="p-b"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 1200"
                value={pctOfB}
                onChange={(e) => setPctOfB(e.target.value)}
                className="rz-input mt-1 tabular-nums"
              />
            </div>
            <div className="border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-3 tabular-nums">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">
                {pctOfA || 0}% of {pctOfB || 0} equals
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#18191B] dark:text-white">
                {pctValue.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </p>
            </div>
          </div>

          {/* Freelance Net Payout */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#121317] p-5">
            <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">Freelance Net Payout</h2>
            <div>
              <label htmlFor="f-gross" className="block text-xs text-[#2E3035] dark:text-[#E5E7EB]">
                Contract Gross ($)
              </label>
              <input
                id="f-gross"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 1000"
                value={feeGross}
                onChange={(e) => setFeeGross(e.target.value)}
                className="rz-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="f-rate" className="block text-xs text-[#2E3035] dark:text-[#E5E7EB]">
                Platform / Payment Fee (%)
              </label>
              <input
                id="f-rate"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 10"
                value={feeRate}
                onChange={(e) => setFeeRate(e.target.value)}
                className="rz-input mt-1 tabular-nums"
              />
            </div>
            <div className="space-y-1.5 border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-3 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5F6268] dark:text-[#95979D]">Fee Deducted</span>
                <span className="text-[#2E3035] dark:text-[#E5E7EB]">-${feeCut.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5F6268] dark:text-[#95979D]">Net Take-Home</span>
                <span className="font-bold text-[#18191B] dark:text-white">${netPayout.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#E5E7EB]" aria-hidden="true" />
        Auto-keyboard ready on desktop &amp; mobile · Safe local expression parser with zero server calls.
      </p>
    </div>
  );
}

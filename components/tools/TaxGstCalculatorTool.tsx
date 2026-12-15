'use client';

import React, { useMemo, useState } from 'react';

type TaxMode = 'exclusive' | 'inclusive';
const PRESET_RATES = [5, 7.5, 10, 12, 15, 17, 18, 20];

export function TaxGstCalculatorTool() {
  const [mode, setMode] = useState<TaxMode>('exclusive');
  const [amountInput, setAmountInput] = useState('1000');
  const [rateInput, setRateInput] = useState('18');
  const [currencySymbol, setCurrencySymbol] = useState('$');

  const result = useMemo(() => {
    const amount = Math.max(0, parseFloat(amountInput) || 0);
    const rate = Math.max(0, parseFloat(rateInput) || 0);

    if (mode === 'exclusive') {
      const tax = (amount * rate) / 100;
      const gross = amount + tax;
      return { net: amount, tax, gross, halfTax: tax / 2 };
    }
    // Tax-inclusive: extract pre-tax net from gross total
    const net = rate > 0 ? amount / (1 + rate / 100) : amount;
    const tax = amount - net;
    return { net, tax, gross: amount, halfTax: tax / 2 };
  }, [amountInput, mode, rateInput]);

  const fmt = (v: number) =>
    `${currencySymbol}${v.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('exclusive')}
          className={mode === 'exclusive' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Add Tax (GST/VAT Exclusive)
        </button>
        <button
          type="button"
          onClick={() => setMode('inclusive')}
          className={mode === 'inclusive' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Extract Tax (GST/VAT Inclusive)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="tax-amount" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                {mode === 'exclusive' ? 'Net Pre-Tax Amount' : 'Gross Tax-Inclusive Total'}
              </label>
              <input
                id="tax-amount"
                type="number"
                min={0}
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="e.g. 1000"
                className="rz-input mt-1.5 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="tax-sym" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Symbol
              </label>
              <select
                id="tax-sym"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="rz-input mt-1.5 text-sm"
              >
                <option value="$" className="bg-white dark:bg-[#1A1B1E]">$ (USD)</option>
                <option value="€" className="bg-white dark:bg-[#1A1B1E]">€ (EUR)</option>
                <option value="£" className="bg-white dark:bg-[#1A1B1E]">£ (GBP)</option>
                <option value="Rs " className="bg-white dark:bg-[#1A1B1E]">Rs (PKR)</option>
                <option value="₹" className="bg-white dark:bg-[#1A1B1E]">₹ (INR)</option>
                <option value="AED " className="bg-white dark:bg-[#1A1B1E]">AED</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="tax-rate" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Tax Rate (% GST / VAT / Sales Tax)
            </label>
            <input
              id="tax-rate"
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="e.g. 18"
              className="rz-input mt-1.5 tabular-nums"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PRESET_RATES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRateInput(String(r))}
                  className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums cursor-pointer ${
                    Number(rateInput) === r
                      ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                      : 'border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7] hover:border-[#18191B]/40 dark:hover:border-white/40'
                  }`}
                >
                  {r}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-6">
          <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-5">
            <p className="text-xs uppercase tracking-wider text-[#5F6268] dark:text-[#95979D]">
              {mode === 'exclusive' ? 'Gross Total (With Tax)' : 'Net Price (Before Tax)'}
            </p>
            <p className="mt-1.5 font-mono text-3xl font-bold text-[#18191B] dark:text-white tabular-nums">
              {fmt(mode === 'exclusive' ? result.gross : result.net)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Net Amount</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                {fmt(result.net)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Total Tax ({rateInput || 0}%)</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                {fmt(result.tax)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Half Split (CGST / Federal)</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#2E3035] dark:text-[#E4E5E7] tabular-nums">
                {fmt(result.halfTax)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Half Split (SGST / State)</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#2E3035] dark:text-[#E4E5E7] tabular-nums">
                {fmt(result.halfTax)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

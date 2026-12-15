'use client';

import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { triggerDownload } from '@/lib/siteConfig';

interface ScheduleRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'PKR', symbol: 'Rs ' },
  { code: 'INR', symbol: '₹' },
  { code: 'AED', symbol: 'AED ' },
  { code: 'CAD', symbol: 'CA$' },
];

export function LoanEmiCalculatorTool() {
  const [currency, setCurrency] = useState('USD');
  const [principalInput, setPrincipalInput] = useState('250000');
  const [rateInput, setRateInput] = useState('6.5');
  const [tenureInput, setTenureInput] = useState('15');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
  const [showAllRows, setShowAllRows] = useState(false);

  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? '$';

  const calc = useMemo(() => {
    const P = Math.max(0, parseFloat(principalInput) || 0);
    const annualRate = Math.max(0, parseFloat(rateInput) || 0);
    const rawTenure = Math.max(1, parseInt(tenureInput, 10) || 1);
    const n = tenureUnit === 'years' ? rawTenure * 12 : rawTenure;
    const r = annualRate / 12 / 100;

    let emi = 0;
    if (P > 0) {
      if (r === 0) {
        emi = P / n;
      } else {
        const factor = Math.pow(1 + r, n);
        emi = (P * r * factor) / (factor - 1);
      }
    }

    const totalPayment = emi * n;
    const totalInterest = Math.max(0, totalPayment - P);
    const principalSharePct = totalPayment > 0 ? (P / totalPayment) * 100 : 100;

    const schedule: ScheduleRow[] = [];
    let balance = P;
    const maxSchedule = Math.min(n, 480);
    for (let m = 1; m <= maxSchedule; m++) {
      const interest = balance * r;
      const principalPaid = Math.min(balance, Math.max(0, emi - interest));
      balance = Math.max(0, balance - principalPaid);
      schedule.push({
        month: m,
        payment: principalPaid + interest,
        principal: principalPaid,
        interest,
        balance,
      });
    }

    return {
      P,
      n,
      emi,
      totalPayment,
      totalInterest,
      principalSharePct,
      schedule,
    };
  }, [principalInput, rateInput, tenureInput, tenureUnit]);

  const fmt = (num: number) =>
    `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const downloadCsv = () => {
    const header = 'Month,Monthly Payment,Principal,Interest,Remaining Balance';
    const lines = calc.schedule.map(
      (r) =>
        `${r.month},${r.payment.toFixed(2)},${r.principal.toFixed(2)},${r.interest.toFixed(2)},${r.balance.toFixed(2)}`
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    triggerDownload(blob, 'reliablz-loan-amortization.csv');
  };

  const visibleRows = showAllRows ? calc.schedule : calc.schedule.slice(0, 12);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
          <div>
            <label htmlFor="loan-currency" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Currency
            </label>
            <select
              id="loan-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rz-input mt-1.5 text-sm"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-white dark:bg-[#1A1B1E]">
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="loan-principal" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Loan Principal Amount
            </label>
            <input
              id="loan-principal"
              type="number"
              min={0}
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              placeholder="e.g. 250000"
              className="rz-input mt-1.5 tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="loan-rate" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Annual Interest Rate (% p.a.)
            </label>
            <input
              id="loan-rate"
              type="number"
              min={0}
              max={60}
              step={0.1}
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="e.g. 6.5"
              className="rz-input mt-1.5 tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="loan-tenure" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Loan Tenure
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="loan-tenure"
                type="number"
                min={1}
                max={tenureUnit === 'years' ? 40 : 480}
                value={tenureInput}
                onChange={(e) => setTenureInput(e.target.value)}
                placeholder={tenureUnit === 'years' ? 'e.g. 15' : 'e.g. 180'}
                className="rz-input tabular-nums"
              />
              <select
                value={tenureUnit}
                onChange={(e) => setTenureUnit(e.target.value as 'years' | 'months')}
                aria-label="Tenure unit"
                className="rz-input !w-32 text-sm"
              >
                <option value="years" className="bg-white dark:bg-[#1A1B1E]">Years</option>
                <option value="months" className="bg-white dark:bg-[#1A1B1E]">Months</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-7">
          <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#5F6268] dark:text-[#95979D]">
              Estimated Monthly EMI ({calc.n} installments)
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-[#18191B] dark:text-white tabular-nums sm:text-4xl">
              {fmt(calc.emi)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Principal</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                {fmt(calc.P)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Total Interest</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                {fmt(calc.totalInterest)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Total Payment</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                {fmt(calc.totalPayment)}
              </p>
            </div>
          </div>

          {/* Principal vs Interest Ratio Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
              <span>Principal ({calc.principalSharePct.toFixed(1)}%)</span>
              <span>Interest ({(100 - calc.principalSharePct).toFixed(1)}%)</span>
            </div>
            <div className="rz-progress">
              <div
                className="rz-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, calc.principalSharePct))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Amortization Schedule */}
      {calc.schedule.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[#18191B] dark:text-white">
              Monthly Amortization Schedule
            </h3>
            <div className="flex gap-2">
              {calc.schedule.length > 12 && (
                <button
                  type="button"
                  onClick={() => setShowAllRows((v) => !v)}
                  className="btn-secondary !px-3.5 !py-1.5 !text-xs"
                >
                  {showAllRows ? 'Show First 12 Months' : `Show All ${calc.schedule.length} Months`}
                </button>
              )}
              <button
                type="button"
                onClick={downloadCsv}
                className="btn-primary !px-3.5 !py-1.5 !text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-auto rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="sticky top-0 bg-white dark:bg-[#1A1B1E] text-[#5F6268] dark:text-[#95979D]">
                <tr>
                  <th className="px-3 py-2 font-medium">Month</th>
                  <th className="px-3 py-2 font-medium">Payment</th>
                  <th className="px-3 py-2 font-medium">Principal</th>
                  <th className="px-3 py-2 font-medium">Interest</th>
                  <th className="px-3 py-2 font-medium">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E5E7] dark:divide-[#2A2C30] text-[#2E3035] dark:text-[#E4E5E7]">
                {visibleRows.map((row) => (
                  <tr key={row.month} className="hover:bg-[#EFEFF2] dark:hover:bg-[#141519]">
                    <td className="px-3 py-2 font-mono text-[#18191B] dark:text-white">#{row.month}</td>
                    <td className="px-3 py-2 font-mono">{fmt(row.payment)}</td>
                    <td className="px-3 py-2 font-mono">{fmt(row.principal)}</td>
                    <td className="px-3 py-2 font-mono text-[#5F6268] dark:text-[#95979D]">{fmt(row.interest)}</td>
                    <td className="px-3 py-2 font-mono">{fmt(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

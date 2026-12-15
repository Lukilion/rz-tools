'use client';

import React, { useState } from 'react';
import { Lock, Plus, Printer, Trash2, Upload } from 'lucide-react';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: 'CA$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'AED', symbol: 'AED ' },
  { code: 'PKR', symbol: 'Rs ' },
  { code: 'INR', symbol: '₹' },
  { code: 'JPY', symbol: '¥' },
];

export function InvoiceGeneratorTool() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState('Reliablz Studio');
  const [businessDetails, setBusinessDetails] = useState(
    'billing@reliablzz.com\n120 Market St, Suite 400\nSan Francisco, CA'
  );
  const [clientName, setClientName] = useState('Acme Digital Inc.');
  const [clientDetails, setClientDetails] = useState(
    'accounts@acmedigital.example\n42 Park Avenue, New York, NY'
  );
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-001');
  const [issueDate, setIssueDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [dueDate, setDueDate] = useState(() =>
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [currency, setCurrency] = useState('USD');
  const [taxRate, setTaxRate] = useState<number>(0);
  const [discountRate, setDiscountRate] = useState<number>(0);
  const [notes, setNotes] = useState(
    'Thank you for your business. Payment is due within 14 days via bank transfer or Reliablz escrow.'
  );
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 'item-1',
      description: 'Brand Identity & Web Design System',
      quantity: 1,
      rate: 1800,
    },
    {
      id: 'item-2',
      description: 'Frontend Development & Performance Audit (hrs)',
      quantity: 12,
      rate: 95,
    },
  ]);

  const symbol =
    CURRENCIES.find((c) => c.code === currency)?.symbol ?? '$';

  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.rate),
    0
  );
  const discountAmount = subtotal * (Math.max(0, Math.min(100, discountRate)) / 100);
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxable * (Math.max(0, taxRate) / 100);
  const total = taxable + taxAmount;

  const fmt = (val: number) =>
    `${symbol}${val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        description: 'Deliverable item',
        quantity: 1,
        rate: 100,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  return (
    <div className="space-y-8">
      {/* Editor Controls (Hidden on Print) */}
      <div className="no-print space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#9da7b3]">
            <Lock className="h-3.5 w-3.5 text-[#2E3035] dark:text-[#e1e4e6]" aria-hidden="true" />
            Always free &amp; private: invoice data stays exclusively inside your browser.
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">From (Your Business)</h2>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white cursor-pointer">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {logoUrl ? 'Change Logo' : 'Add Logo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="text"
              aria-label="Business name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Reliablz Studio"
              className="rz-input"
            />
            <textarea
              rows={3}
              aria-label="Business address and contact details"
              value={businessDetails}
              onChange={(e) => setBusinessDetails(e.target.value)}
              placeholder="e.g. billing@yourstudio.com&#10;Street address, City, Country"
              className="rz-input resize-none text-sm"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-4">
            <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">Bill To (Client)</h2>
            <input
              type="text"
              aria-label="Client name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Acme Digital Inc."
              className="rz-input"
            />
            <textarea
              rows={3}
              aria-label="Client address and email"
              value={clientDetails}
              onChange={(e) => setClientDetails(e.target.value)}
              placeholder="e.g. accounts@client.com&#10;Client billing address"
              className="rz-input resize-none text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="inv-num" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
              Invoice #
            </label>
            <input
              id="inv-num"
              type="text"
              placeholder="e.g. INV-2026-001"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="rz-input mt-1.5 font-mono text-sm"
            />
          </div>
          <div>
            <label htmlFor="inv-currency" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
              Currency
            </label>
            <select
              id="inv-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rz-input mt-1.5"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-white dark:bg-[#1A1B1E]">
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="inv-issue" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
              Issue Date
            </label>
            <input
              id="inv-issue"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="rz-input mt-1.5 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="inv-due" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
              Due Date
            </label>
            <input
              id="inv-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rz-input mt-1.5 tabular-nums"
            />
          </div>
        </div>

        {/* Line Items Editor */}
        <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">Line Items</h2>
            <button
              type="button"
              onClick={addItem}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Row
            </button>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 items-center gap-2"
              >
                <input
                  type="text"
                  aria-label="Item description"
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, { description: e.target.value })
                  }
                  placeholder="Service or deliverable description"
                  className="rz-input col-span-12 sm:col-span-6 text-sm"
                />
                <input
                  type="number"
                  aria-label="Quantity"
                  min={0}
                  step="any"
                  placeholder="Qty (e.g. 1)"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(item.id, { quantity: Number(e.target.value) })
                  }
                  className="rz-input col-span-4 sm:col-span-2 text-sm tabular-nums"
                />
                <input
                  type="number"
                  aria-label="Unit rate"
                  min={0}
                  step="any"
                  placeholder="Rate (e.g. 150)"
                  value={item.rate}
                  onChange={(e) =>
                    updateItem(item.id, { rate: Number(e.target.value) })
                  }
                  className="rz-input col-span-6 sm:col-span-3 text-sm tabular-nums"
                />
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove line item"
                    disabled={items.length === 1}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5F6268] dark:text-[#9da7b3] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[#E4E5E7] dark:border-white/10 pt-4 sm:grid-cols-3">
            <div>
              <label htmlFor="inv-tax" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Tax (%)
              </label>
              <input
                id="inv-tax"
                type="number"
                min={0}
                max={100}
                step="0.1"
                placeholder="e.g. 5"
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="rz-input mt-1.5 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="inv-discount" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Discount (%)
              </label>
              <input
                id="inv-discount"
                type="number"
                min={0}
                max={100}
                step="0.1"
                placeholder="e.g. 10"
                value={discountRate}
                onChange={(e) => setDiscountRate(Number(e.target.value))}
                className="rz-input mt-1.5 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="inv-notes" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Payment Notes
              </label>
              <input
                id="inv-notes"
                type="text"
                placeholder="e.g. Payment due within 14 days via bank transfer"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rz-input mt-1.5 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Print-Ready Invoice Sheet */}
      <div className="print-only-sheet rounded-2xl bg-white p-6 text-slate-900 shadow-xl sm:p-10">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Business logo"
                className="h-14 w-14 rounded-lg object-contain"
              />
            )}
            <div>
              <p className="text-xl font-bold text-slate-900">{businessName}</p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                {businessDetails}
              </p>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="font-editorial text-3xl font-semibold tracking-tight text-slate-800">
              INVOICE
            </p>
            <p className="mt-1 font-mono text-xs text-slate-600">{invoiceNumber}</p>
            <div className="mt-2 space-y-0.5 text-xs text-slate-600 tabular-nums">
              <p>Issued: {issueDate}</p>
              <p>Due: {dueDate}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Bill To
          </p>
          <p className="mt-1 text-base font-semibold text-slate-900">{clientName}</p>
          <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {clientDetails}
          </p>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="pb-2.5">Description</th>
                <th className="pb-2.5 text-right">Qty</th>
                <th className="pb-2.5 text-right">Rate</th>
                <th className="pb-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 font-medium text-slate-800">
                    {item.description || '—'}
                  </td>
                  <td className="py-3 text-right tabular-nums text-slate-700">
                    {item.quantity}
                  </td>
                  <td className="py-3 text-right tabular-nums text-slate-700">
                    {fmt(item.rate)}
                  </td>
                  <td className="py-3 text-right font-medium tabular-nums text-slate-900">
                    {fmt(Math.max(0, item.quantity) * Math.max(0, item.rate))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{fmt(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Discount ({discountRate}%)</span>
                <span>-{fmt(discountAmount)}</span>
              </div>
            )}
            {taxAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Tax ({taxRate}%)</span>
                <span>{fmt(taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-300 pt-2.5 text-base font-bold text-slate-900">
              <span>Total Due ({currency})</span>
              <span>{fmt(total)}</span>
            </div>
          </div>
        </div>

        {notes && (
          <div className="mt-8 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-800">Notes</p>
            <p className="mt-1">{notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

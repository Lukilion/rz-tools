'use client';

import React, { useMemo, useState } from 'react';

type CalcTab = 'age' | 'diff' | 'offset';

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDate(iso: string): Date | null {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function calendarDiff(start: Date, end: Date) {
  let from = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let to = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const swapped = from > to;
  if (swapped) {
    const tmp = from;
    from = to;
    to = tmp;
  }

  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));

  // Count weekday business days (Mon-Fri)
  let businessDays = 0;
  const maxLoop = Math.min(totalDays, 36500);
  const cursor = new Date(from);
  for (let i = 0; i < maxLoop; i++) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) businessDays++;
    cursor.setDate(cursor.getDate() + 1);
  }

  return { years, months, days, totalDays, weeks: Math.floor(totalDays / 7), businessDays, swapped };
}

export function DateAgeCalculatorTool() {
  const [todayIso] = useState<string>(() => toIsoDate(new Date()));
  const [tab, setTab] = useState<CalcTab>('age');

  // Age
  const [birthDate, setBirthDate] = useState('1996-06-15');
  const [asOfDate, setAsOfDate] = useState(() => toIsoDate(new Date()));

  // Diff
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState(() => toIsoDate(new Date()));

  // Offset
  const [baseDate, setBaseDate] = useState(() => toIsoDate(new Date()));
  const [offsetDays, setOffsetDays] = useState('90');
  const [offsetDir, setOffsetDir] = useState<'add' | 'sub'>('add');

  const ageCalc = useMemo(() => {
    const dob = parseLocalDate(birthDate);
    const ref = parseLocalDate(asOfDate);
    if (!dob || !ref) return null;
    const diff = calendarDiff(dob, ref);

    // Next birthday relative to ref
    let nextBday = new Date(ref.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBday <= ref) {
      nextBday = new Date(ref.getFullYear() + 1, dob.getMonth(), dob.getDate());
    }
    const daysUntilBirthday = Math.round(
      (nextBday.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24)
    );
    const bornWeekday = dob.toLocaleDateString(undefined, { weekday: 'long' });

    return { ...diff, daysUntilBirthday, bornWeekday };
  }, [asOfDate, birthDate]);

  const diffCalc = useMemo(() => {
    const s = parseLocalDate(startDate);
    const e = parseLocalDate(endDate);
    if (!s || !e) return null;
    return calendarDiff(s, e);
  }, [endDate, startDate]);

  const offsetResult = useMemo(() => {
    const base = parseLocalDate(baseDate);
    const n = parseInt(offsetDays, 10) || 0;
    if (!base) return null;
    const target = new Date(base);
    target.setDate(target.getDate() + (offsetDir === 'add' ? n : -n));
    return {
      iso: toIsoDate(target),
      readable: target.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };
  }, [baseDate, offsetDays, offsetDir]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('age')}
          className={tab === 'age' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Age Calculator
        </button>
        <button
          type="button"
          onClick={() => setTab('diff')}
          className={tab === 'diff' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Date Difference
        </button>
        <button
          type="button"
          onClick={() => setTab('offset')}
          className={tab === 'offset' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Add / Subtract Days
        </button>
      </div>

      {tab === 'age' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
            <div>
              <label htmlFor="age-dob" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Date of Birth
              </label>
              <input
                id="age-dob"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="age-ref" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Calculate Age On
              </label>
              <input
                id="age-ref"
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>
            <button
              type="button"
              onClick={() => setAsOfDate(todayIso)}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              Reset to Today
            </button>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-7">
            {ageCalc && (
              <>
                <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-5">
                  <p className="text-xs uppercase tracking-wider text-[#5F6268] dark:text-[#95979D]">Exact Age</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#18191B] dark:text-white tabular-nums sm:text-3xl">
                    {ageCalc.years} yrs · {ageCalc.months} mos · {ageCalc.days} days
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Total Days</p>
                    <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                      {ageCalc.totalDays.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Total Weeks</p>
                    <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                      {ageCalc.weeks.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Next Birthday</p>
                    <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                      {ageCalc.daysUntilBirthday} days
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#5F6268] dark:text-[#95979D]">
                  Born on a <span className="font-semibold text-[#18191B] dark:text-white">{ageCalc.bornWeekday}</span> · Approximately{' '}
                  <span className="font-mono text-[#18191B] dark:text-white tabular-nums">
                    {(ageCalc.totalDays * 24).toLocaleString()}
                  </span>{' '}
                  hours lived.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'diff' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
            <div>
              <label htmlFor="diff-start" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Start Date
              </label>
              <input
                id="diff-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="diff-end" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                End Date
              </label>
              <input
                id="diff-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-7">
            {diffCalc && (
              <>
                <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-5">
                  <p className="text-xs uppercase tracking-wider text-[#5F6268] dark:text-[#95979D]">Calendar Duration</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#18191B] dark:text-white tabular-nums sm:text-3xl">
                    {diffCalc.years} yrs · {diffCalc.months} mos · {diffCalc.days} days
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Total Days</p>
                    <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                      {diffCalc.totalDays.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Full Weeks</p>
                    <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                      {diffCalc.weeks.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5">
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Business Days</p>
                    <p className="mt-1 font-mono text-base font-semibold text-[#18191B] dark:text-white tabular-nums">
                      {diffCalc.businessDays.toLocaleString()}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'offset' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
            <div>
              <label htmlFor="off-base" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Starting Date
              </label>
              <input
                id="off-base"
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="off-dir" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Operation
                </label>
                <select
                  id="off-dir"
                  value={offsetDir}
                  onChange={(e) => setOffsetDir(e.target.value as 'add' | 'sub')}
                  className="rz-input mt-1.5 text-sm"
                >
                  <option value="add" className="bg-white dark:bg-[#1A1B1E]">Add (+)</option>
                  <option value="sub" className="bg-white dark:bg-[#1A1B1E]">Subtract (−)</option>
                </select>
              </div>
              <div>
                <label htmlFor="off-days" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Number of Days
                </label>
                <input
                  id="off-days"
                  type="number"
                  min={0}
                  value={offsetDays}
                  onChange={(e) => setOffsetDays(e.target.value)}
                  placeholder="e.g. 90"
                  className="rz-input mt-1.5 tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-6 lg:col-span-7">
            {offsetResult && (
              <>
                <p className="text-xs uppercase tracking-wider text-[#5F6268] dark:text-[#95979D]">Resulting Date</p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#18191B] dark:text-white sm:text-3xl">
                  {offsetResult.readable}
                </p>
                <p className="mt-2 font-mono text-sm text-[#5F6268] dark:text-[#95979D]">{offsetResult.iso}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

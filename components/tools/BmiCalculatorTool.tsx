'use client';

import React, { useMemo, useState } from 'react';

type UnitSystem = 'metric' | 'imperial';

export function BmiCalculatorTool() {
  const [system, setSystem] = useState<UnitSystem>('metric');

  // Metric
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('72');

  // Imperial
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('9');
  const [weightLbs, setWeightLbs] = useState('158');

  const calc = useMemo(() => {
    let meters = 0;
    let kg = 0;

    if (system === 'metric') {
      meters = Math.max(0.5, (parseFloat(heightCm) || 0) / 100);
      kg = Math.max(0, parseFloat(weightKg) || 0);
    } else {
      const totalInches = Math.max(
        20,
        (parseFloat(heightFt) || 0) * 12 + (parseFloat(heightIn) || 0)
      );
      meters = totalInches * 0.0254;
      kg = Math.max(0, (parseFloat(weightLbs) || 0) * 0.45359237);
    }

    const bmi = meters > 0 ? kg / (meters * meters) : 0;
    const minHealthyKg = 18.5 * meters * meters;
    const maxHealthyKg = 24.9 * meters * meters;

    let category = 'Healthy Weight';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 25) category = 'Healthy Weight';
    else if (bmi < 30) category = 'Overweight';
    else category = 'Obese';

    // Map BMI 14..40 onto 0..100% progress bar
    const scalePct = Math.max(0, Math.min(100, ((bmi - 14) / (40 - 14)) * 100));

    return {
      bmi,
      category,
      scalePct,
      minHealthyKg,
      maxHealthyKg,
      minHealthyLbs: minHealthyKg * 2.20462,
      maxHealthyLbs: maxHealthyKg * 2.20462,
    };
  }, [heightCm, heightFt, heightIn, system, weightKg, weightLbs]);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSystem('metric')}
          className={system === 'metric' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Metric (cm / kg)
        </button>
        <button
          type="button"
          onClick={() => setSystem('imperial')}
          className={system === 'imperial' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          Imperial (ft / lbs)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
          {system === 'metric' ? (
            <>
              <div>
                <label htmlFor="bmi-cm" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Height (cm)
                </label>
                <input
                  id="bmi-cm"
                  type="number"
                  min={50}
                  max={260}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="e.g. 175"
                  className="rz-input mt-1.5 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="bmi-kg" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Weight (kg)
                </label>
                <input
                  id="bmi-kg"
                  type="number"
                  min={15}
                  max={350}
                  step={0.1}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 72"
                  className="rz-input mt-1.5 tabular-nums"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bmi-ft" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Height (ft)
                  </label>
                  <input
                    id="bmi-ft"
                    type="number"
                    min={2}
                    max={8}
                    value={heightFt}
                    onChange={(e) => setHeightFt(e.target.value)}
                    placeholder="e.g. 5"
                    className="rz-input mt-1.5 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="bmi-in" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Inches (in)
                  </label>
                  <input
                    id="bmi-in"
                    type="number"
                    min={0}
                    max={11}
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    placeholder="e.g. 9"
                    className="rz-input mt-1.5 tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="bmi-lbs" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Weight (lbs)
                </label>
                <input
                  id="bmi-lbs"
                  type="number"
                  min={40}
                  max={700}
                  value={weightLbs}
                  onChange={(e) => setWeightLbs(e.target.value)}
                  placeholder="e.g. 158"
                  className="rz-input mt-1.5 tabular-nums"
                />
              </div>
            </>
          )}
        </div>

        <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5F6268] dark:text-[#95979D]">Body Mass Index</p>
              <p className="mt-1 font-mono text-4xl font-bold text-[#18191B] dark:text-white tabular-nums">
                {calc.bmi > 0 ? calc.bmi.toFixed(1) : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">WHO Category</p>
              <p className="mt-1 font-heading text-lg font-bold text-[#18191B] dark:text-white">{calc.category}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="rz-progress">
              <div className="rz-progress-fill" style={{ width: `${calc.scalePct}%` }} />
            </div>
            <div className="flex justify-between text-[11px] text-[#5F6268] dark:text-[#95979D] tabular-nums">
              <span>Under &lt;18.5</span>
              <span>Healthy 18.5–24.9</span>
              <span>Over 25–29.9</span>
              <span>Obese 30+</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-4 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
            <p className="text-[#5F6268] dark:text-[#95979D]">Healthy Weight Range for Your Height</p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#18191B] dark:text-white tabular-nums">
              {system === 'metric'
                ? `${calc.minHealthyKg.toFixed(1)} kg – ${calc.maxHealthyKg.toFixed(1)} kg`
                : `${calc.minHealthyLbs.toFixed(1)} lbs – ${calc.maxHealthyLbs.toFixed(1)} lbs`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

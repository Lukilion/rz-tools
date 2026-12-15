'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

type TimerPreset = 'focus' | 'short' | 'long' | 'custom';

function playSubtleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.46);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function PomodoroTimerTool() {
  const [focusMins, setFocusMins] = useState(25);
  const [shortMins, setShortMins] = useState(5);
  const [longMins, setLongMins] = useState(15);
  const [customMins, setCustomMins] = useState(10);

  const [preset, setPreset] = useState<TimerPreset>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completedSessions, setCompletedSessions] = useState(0);

  const getTotalSeconds = useCallback(
    (p: TimerPreset) => {
      if (p === 'focus') return Math.max(1, focusMins) * 60;
      if (p === 'short') return Math.max(1, shortMins) * 60;
      if (p === 'long') return Math.max(1, longMins) * 60;
      return Math.max(1, customMins) * 60;
    },
    [customMins, focusMins, longMins, shortMins]
  );

  const selectPreset = (p: TimerPreset) => {
    setRunning(false);
    setPreset(p);
    setSecondsLeft(getTotalSeconds(p));
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (preset === 'focus') {
            setCompletedSessions((s) => s + 1);
          }
          if (soundEnabled) playSubtleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [preset, running, soundEnabled]);

  const totalSecs = getTotalSeconds(preset);
  const elapsedPct =
    totalSecs > 0 ? Math.min(100, Math.max(0, ((totalSecs - secondsLeft) / totalSecs) * 100)) : 0;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'focus', label: `Focus (${focusMins}m)` },
              { id: 'short', label: `Short Break (${shortMins}m)` },
              { id: 'long', label: `Long Break (${longMins}m)` },
              { id: 'custom', label: `Custom (${customMins}m)` },
            ] as { id: TimerPreset; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={
                preset === item.id
                  ? 'btn-primary !px-3.5 !py-2 !text-xs'
                  : 'btn-secondary !px-3.5 !py-2 !text-xs'
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((v) => !v)}
          className="btn-secondary !px-3 !py-1.5 !text-xs"
          aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              Chime On
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              Muted
            </>
          )}
        </button>
      </div>

      {/* Main Countdown Display */}
      <div className="flex flex-col items-center rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] px-6 py-10 text-center">
        <p className="text-xs font-medium uppercase tracking-widest text-[#5F6268] dark:text-[#95979D]">
          {preset === 'focus'
            ? 'Deep Focus Session'
            : preset === 'short'
              ? 'Short Break'
              : preset === 'long'
                ? 'Long Break'
                : 'Custom Countdown'}
        </p>

        <div className="mt-3 font-mono text-6xl font-bold tracking-tight text-[#18191B] dark:text-white tabular-nums sm:text-7xl">
          {formattedClock}
        </div>

        <div className="mt-6 w-full max-w-md">
          <div className="rz-progress">
            <div className="rz-progress-fill" style={{ width: `${elapsedPct}%` }} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(totalSecs);
              setRunning((r) => !r);
            }}
            className="btn-primary !px-7"
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                {secondsLeft === totalSecs ? 'Start Timer' : 'Resume'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(totalSecs);
            }}
            className="btn-secondary"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        <p className="mt-5 text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
          Completed focus sessions today: <span className="font-semibold text-[#18191B] dark:text-white">{completedSessions}</span>
        </p>
      </div>

      {/* Duration Customizers */}
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4 sm:grid-cols-4">
        {[
          { label: 'Focus (min)', val: focusMins, set: setFocusMins, id: 'focus' as TimerPreset },
          { label: 'Short Break (min)', val: shortMins, set: setShortMins, id: 'short' as TimerPreset },
          { label: 'Long Break (min)', val: longMins, set: setLongMins, id: 'long' as TimerPreset },
          { label: 'Custom (min)', val: customMins, set: setCustomMins, id: 'custom' as TimerPreset },
        ].map((cfg) => (
          <div key={cfg.id}>
            <label htmlFor={`pomo-${cfg.id}`} className="block text-xs text-[#5F6268] dark:text-[#95979D]">
              {cfg.label}
            </label>
            <input
              id={`pomo-${cfg.id}`}
              type="number"
              min={1}
              max={180}
              value={cfg.val}
              onChange={(e) => {
                const n = Math.max(1, Math.min(180, parseInt(e.target.value, 10) || 1));
                cfg.set(n);
                if (preset === cfg.id && !running) {
                  setSecondsLeft(n * 60);
                }
              }}
              placeholder="25"
              className="rz-input mt-1 tabular-nums text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

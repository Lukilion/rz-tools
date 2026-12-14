'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { QuotaTier, ToolKind } from '@/data/toolsCatalog';

export const QUOTA_STORAGE_KEY = 'rz_tools_quota_v1';
export const FREE_DAILY_SESSIONS = 3;
export const FREE_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const PRO_MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB
export const FREE_MAX_FILES = 1;
export const FREE_MERGE_MAX_FILES = 2;
export const PRO_MAX_FILES = 20;

interface StoredQuotaState {
  date: string; // YYYY-MM-DD
  sessionsUsed: number;
  isPro: boolean;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  limitType?: 'session' | 'file_count' | 'file_size';
}

interface QuotaContextValue {
  hydrated: boolean;
  isPro: boolean;
  sessionsUsed: number;
  sessionsRemaining: number;
  dailyLimit: number;
  maxFileBytes: number;
  getMaxFilesForTool: (kind?: ToolKind) => number;
  canRunSession: (tier: QuotaTier) => boolean;
  validateFiles: (
    files: File[],
    tier: QuotaTier,
    kind?: ToolKind
  ) => FileValidationResult;
  consumeSession: (tier: QuotaTier) => void;
  upgradeModalOpen: boolean;
  upgradeReason: string | null;
  openUpgradeModal: (reason?: string) => void;
  closeUpgradeModal: () => void;
  activateProDemo: () => void;
  resetToFreeDemo: () => void;
  startCheckout: (returnPath?: string) => Promise<{
    mode: 'stripe' | 'demo' | 'error';
    message?: string;
  }>;
}

const QuotaContext = createContext<QuotaContextValue | undefined>(undefined);

function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readStoredState(): StoredQuotaState {
  const today = getTodayKey();
  if (typeof window === 'undefined') {
    return { date: today, sessionsUsed: 0, isPro: false };
  }
  try {
    const raw = window.localStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) {
      return { date: today, sessionsUsed: 0, isPro: false };
    }
    const parsed = JSON.parse(raw) as Partial<StoredQuotaState>;
    const isPro = Boolean(parsed.isPro);
    const sameDay = parsed.date === today;
    const sessionsUsed =
      sameDay && typeof parsed.sessionsUsed === 'number' && parsed.sessionsUsed >= 0
        ? Math.floor(parsed.sessionsUsed)
        : 0;
    return { date: today, sessionsUsed, isPro };
  } catch {
    return { date: today, sessionsUsed: 0, isPro: false };
  }
}

function writeStoredState(state: StoredQuotaState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore private-browsing storage quota exceptions gracefully
  }
}

export function QuotaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredQuotaState>(() => ({
    date: getTodayKey(),
    sessionsUsed: 0,
    isPro: false,
  }));
  const [hydrated, setHydrated] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      const initial = readStoredState();

      // Check Stripe return query parameter (?upgraded=true)
      const params = new URLSearchParams(window.location.search);
      if (params.get('upgraded') === 'true') {
        initial.isPro = true;
        writeStoredState(initial);
      }

      setState(initial);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((next: StoredQuotaState) => {
    setState(next);
    writeStoredState(next);
  }, []);

  const syncDayIfNeeded = useCallback((): StoredQuotaState => {
    const today = getTodayKey();
    if (state.date !== today) {
      const refreshed: StoredQuotaState = {
        date: today,
        sessionsUsed: 0,
        isPro: state.isPro,
      };
      persist(refreshed);
      return refreshed;
    }
    return state;
  }, [persist, state]);

  const maxFileBytes = state.isPro ? PRO_MAX_FILE_BYTES : FREE_MAX_FILE_BYTES;

  const getMaxFilesForTool = useCallback(
    (kind?: ToolKind): number => {
      if (state.isPro) return PRO_MAX_FILES;
      if (kind === 'merge-pdf') return FREE_MERGE_MAX_FILES;
      return FREE_MAX_FILES;
    },
    [state.isPro]
  );

  const canRunSession = useCallback(
    (tier: QuotaTier): boolean => {
      if (tier === 'always_free') return true;
      const current = syncDayIfNeeded();
      if (current.isPro) return true;
      return current.sessionsUsed < FREE_DAILY_SESSIONS;
    },
    [syncDayIfNeeded]
  );

  const validateFiles = useCallback(
    (files: File[], tier: QuotaTier, kind?: ToolKind): FileValidationResult => {
      if (files.length === 0) {
        return { valid: false, error: 'Please select at least one file to continue.' };
      }

      if (tier === 'always_free') {
        return { valid: true };
      }

      const current = syncDayIfNeeded();
      if (!current.isPro && current.sessionsUsed >= FREE_DAILY_SESSIONS) {
        return {
          valid: false,
          limitType: 'session',
          error: `You have used all ${FREE_DAILY_SESSIONS} free sessions for today. Upgrade to Pro for unlimited conversions, or return tomorrow.`,
        };
      }

      const maxFiles = getMaxFilesForTool(kind);
      if (files.length > maxFiles) {
        return {
          valid: false,
          limitType: 'file_count',
          error: current.isPro
            ? `Pro batch limit is ${PRO_MAX_FILES} files per session.`
            : `Free plan allows up to ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'} per session. Upgrade to Pro to batch up to ${PRO_MAX_FILES} files at once.`,
        };
      }

      const maxBytes = current.isPro ? PRO_MAX_FILE_BYTES : FREE_MAX_FILE_BYTES;
      const oversized = files.find((f) => f.size > maxBytes);
      if (oversized) {
        const limitLabel = current.isPro ? '100 MB' : '5 MB';
        return {
          valid: false,
          limitType: 'file_size',
          error: `"${oversized.name}" exceeds the ${limitLabel} ${current.isPro ? 'Pro' : 'Free'} file size limit.${current.isPro ? '' : ' Upgrade to Pro for files up to 100 MB.'}`,
        };
      }

      return { valid: true };
    },
    [getMaxFilesForTool, syncDayIfNeeded]
  );

  const consumeSession = useCallback(
    (tier: QuotaTier) => {
      if (tier === 'always_free') return;
      const today = getTodayKey();
      setState((prev) => {
        if (prev.isPro) return prev;
        const baseUsed = prev.date === today ? prev.sessionsUsed : 0;
        const next: StoredQuotaState = {
          date: today,
          sessionsUsed: baseUsed + 1,
          isPro: false,
        };
        writeStoredState(next);
        return next;
      });
    },
    []
  );

  const openUpgradeModal = useCallback((reason?: string) => {
    setUpgradeReason(reason ?? null);
    setUpgradeModalOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModalOpen(false);
    setUpgradeReason(null);
  }, []);

  const activateProDemo = useCallback(() => {
    persist({
      date: getTodayKey(),
      sessionsUsed: state.sessionsUsed,
      isPro: true,
    });
    setUpgradeModalOpen(false);
    setUpgradeReason(null);
  }, [persist, state.sessionsUsed]);

  const resetToFreeDemo = useCallback(() => {
    persist({
      date: getTodayKey(),
      sessionsUsed: 0,
      isPro: false,
    });
  }, [persist]);

  const startCheckout = useCallback(
    async (
      returnPath = '/pricing'
    ): Promise<{ mode: 'stripe' | 'demo' | 'error'; message?: string }> => {
      try {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ returnPath }),
        });
        const data = (await response.json()) as {
          url?: string;
          demo?: boolean;
          error?: string;
        };

        if (response.ok && data.url) {
          window.location.assign(data.url);
          return { mode: 'stripe' };
        }

        if (response.ok && data.demo) {
          activateProDemo();
          return {
            mode: 'demo',
            message: 'Pro demo activated locally in your browser.',
          };
        }

        return {
          mode: 'error',
          message: data.error || 'Could not initiate checkout. Please try again.',
        };
      } catch {
        activateProDemo();
        return {
          mode: 'demo',
          message: 'Pro demo activated locally in your browser.',
        };
      }
    },
    [activateProDemo]
  );

  const sessionsRemaining = state.isPro
    ? Infinity
    : Math.max(0, FREE_DAILY_SESSIONS - state.sessionsUsed);

  const value = useMemo<QuotaContextValue>(
    () => ({
      hydrated,
      isPro: state.isPro,
      sessionsUsed: state.sessionsUsed,
      sessionsRemaining,
      dailyLimit: FREE_DAILY_SESSIONS,
      maxFileBytes,
      getMaxFilesForTool,
      canRunSession,
      validateFiles,
      consumeSession,
      upgradeModalOpen,
      upgradeReason,
      openUpgradeModal,
      closeUpgradeModal,
      activateProDemo,
      resetToFreeDemo,
      startCheckout,
    }),
    [
      hydrated,
      state.isPro,
      state.sessionsUsed,
      sessionsRemaining,
      maxFileBytes,
      getMaxFilesForTool,
      canRunSession,
      validateFiles,
      consumeSession,
      upgradeModalOpen,
      upgradeReason,
      openUpgradeModal,
      closeUpgradeModal,
      activateProDemo,
      resetToFreeDemo,
      startCheckout,
    ]
  );

  return <QuotaContext.Provider value={value}>{children}</QuotaContext.Provider>;
}

export function useQuota(): QuotaContextValue {
  const ctx = useContext(QuotaContext);
  if (!ctx) {
    throw new Error('useQuota must be used within a QuotaProvider');
  }
  return ctx;
}

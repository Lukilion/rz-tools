'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import { DEFAULT_APP_SETTINGS, type AppRuntimeSettings } from '@/lib/featureFlags';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  settings: AppRuntimeSettings;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [settings, setSettings] = useState<AppRuntimeSettings>(DEFAULT_APP_SETTINGS);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'appSettings', 'global'))
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const data = snap.data();
        setSettings({
          usageLimitsEnabled:
            typeof data.usageLimitsEnabled === 'boolean'
              ? data.usageLimitsEnabled
              : DEFAULT_APP_SETTINGS.usageLimitsEnabled,
          premiumEnabled:
            typeof data.premiumEnabled === 'boolean'
              ? data.premiumEnabled
              : DEFAULT_APP_SETTINGS.premiumEnabled,
          fileCacheMinutes:
            typeof data.fileCacheMinutes === 'number' && data.fileCacheMinutes > 0
              ? data.fileCacheMinutes
              : DEFAULT_APP_SETTINGS.fileCacheMinutes,
          currencyProvider:
            typeof data.currencyProvider === 'string' && data.currencyProvider.trim()
              ? data.currencyProvider
              : DEFAULT_APP_SETTINGS.currencyProvider,
        });
      })
      .catch(() => {
        // Keep default settings if document does not yet exist
      });
    return () => {
      active = false;
    };
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logOut = async () => {
    await signOut(auth);
  };

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      settings,
      signInWithGoogle,
      logOut,
    }),
    [authReady, settings, user]
  );

  return (
    <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}

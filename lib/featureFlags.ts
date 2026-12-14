export interface AppRuntimeSettings {
  usageLimitsEnabled: boolean;
  premiumEnabled: boolean;
  fileCacheMinutes: number;
  currencyProvider: string;
}

/**
 * Usage limits and premium purchase UI are toggled OFF by default so all users
 * can use every tool without restrictions. Flip these flags (or update
 * Firestore `appSettings/global`) whenever you are ready to re-enable them.
 */
export const DEFAULT_APP_SETTINGS: AppRuntimeSettings = {
  usageLimitsEnabled: false,
  premiumEnabled: false,
  fileCacheMinutes: 15,
  currencyProvider: 'google-finance',
};

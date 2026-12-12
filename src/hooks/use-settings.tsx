import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { readSettings } from '@/db/settings-repo';

export type Settings = {
  highContrast: boolean;
  dataSaver: boolean;
};

/**
 * D11: both off by default. The normal palette already meets WCAG AA and
 * pictures are what most people come for.
 */
export const DEFAULT_SETTINGS: Settings = { highContrast: false, dataSaver: false };

type SettingsContextValue = {
  settings: Settings;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function loadSettings(): Settings {
  try {
    return readSettings(DEFAULT_SETTINGS);
  } catch {
    return DEFAULT_SETTINGS; // never block the app because a setting could not be read
  }
}

/**
 * C5: control → state → style.
 *   control: the Settings tab (not built yet) will change these values
 *   state:   this context, one source of truth, read from SQLite
 *   style:   useTheme() picks the palette; the result list decides whether
 *            pictures load by themselves.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  // Read synchronously before the first frame, so a high-contrast user never
  // sees a flash of the normal palette at start-up.
  const [settings] = useState<Settings>(loadSettings);
  const value = useMemo(() => ({ settings }), [settings]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside <SettingsProvider>');
  return context;
}

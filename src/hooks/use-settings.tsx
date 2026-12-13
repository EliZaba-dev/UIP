import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { readSettings, writeSettings } from '@/db/settings-repo';

export type Settings = {
  highContrast: boolean;
  dataSaver: boolean;
};

/**
 * D11: both off by default. The normal palette already meets WCAG AA and
 * pictures are what most people come for; the people who need a setting find
 * it under its own tab, in words, one tap away.
 */
export const DEFAULT_SETTINGS: Settings = { highContrast: false, dataSaver: false };

type SettingsContextValue = {
  settings: Settings;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** The last change works now but could not be stored (shown on the Settings screen). */
  saveFailed: boolean;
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
 *   control: the SettingRow switches on the Settings screen call setSetting()
 *   state:   this context, one source of truth, saved in SQLite
 *   style:   useTheme() picks the palette; the result list decides whether
 *            pictures load by themselves. Both re-render on change.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  // Read synchronously before the first frame, so a high-contrast user never
  // sees a flash of the normal palette at start-up.
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [saveFailed, setSaveFailed] = useState(false);

  const setSetting = useCallback(
    <K extends keyof Settings>(key: K, value: Settings[K]) => {
      const next = { ...DEFAULT_SETTINGS, [key]: value };
      setSettings(next); // the style changes at once (feedback), even if storing fails
      try {
        writeSettings(next);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    },
    [],
  );

  const value = useMemo(() => ({ settings, setSetting, saveFailed }), [settings, setSetting, saveFailed]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside <SettingsProvider>');
  return context;
}

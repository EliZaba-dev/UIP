import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { readSettings, writeSettings } from '@/db/settings-repo';

export type Settings = {
  highContrast: boolean;
  dataSaver: boolean;
};

/**
  * The default settings are used when the user has not changed any settings yet.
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
  * Provides the current settings and a way to change them. The settings are
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  // Read synchronously before the first frame, so a high-contrast user never
  // sees a flash of the normal palette at start-up.
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [saveFailed, setSaveFailed] = useState(false);

  const setSetting = useCallback(
    <K extends keyof Settings>(key: K, value: Settings[K]) => {
      const next = { ...DEFAULT_SETTINGS, [key]: value };
      setSettings(next); 
      try {
        writeSettings(next);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    },
    [settings], // fix error: "React Hook useCallback has a missing dependency: 'settings'. Either include it or remove the dependency array"
  );

  const value = useMemo(() => ({ settings, setSetting, saveFailed }), [settings, setSetting, saveFailed]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside <SettingsProvider>');
  return context;
}

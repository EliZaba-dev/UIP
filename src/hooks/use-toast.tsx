import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useScreenReaderEnabled } from '@/hooks/use-screen-reader';

export type Toast = {
  id: number;
  message: string;
  tone: 'success' | 'error';
  /** e.g. Undo. The toast closes after the action runs. */
  action?: { label: string; onPress: () => void };
  /** Runs when the toast goes away WITHOUT its action (time out, replaced, dismissed). */
  onExpire?: () => void;
};

type ShowToast = Omit<Toast, 'id' | 'tone'> & { tone?: Toast['tone'] };

type ToastContextValue = {
  toast: Toast | null;
  show: (toast: ShowToast) => void;
  runAction: () => void;
  dismiss: () => void;
  /** With a screen reader on, toasts with an action stay until dismissed. */
  persistent: boolean;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/** Long enough to read and reach the button; Undo gets extra time. */
const DURATION_MS = 4000;
const DURATION_WITH_ACTION_MS = 8000;

/**
 * Success feedback and Undo (D6, D8). One toast at a time; a new one replaces
 * the old one (and the old one "expires", so its clean-up still runs).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const current = useRef<Toast | null>(null);
  const nextId = useRef(1);
  const screenReader = useScreenReaderEnabled();

  const close = useCallback((runExpire: boolean) => {
    const closing = current.current;
    current.current = null;
    setToast(null);
    if (runExpire) closing?.onExpire?.();
  }, []);

  const show = useCallback(
    (next: ShowToast) => {
      current.current?.onExpire?.();
      const toastWithId: Toast = { tone: 'success', ...next, id: nextId.current++ };
      current.current = toastWithId;
      setToast(toastWithId);
      // Screen-reader users hear it even though focus stays where it was.
      AccessibilityInfo.announceForAccessibility(
        toastWithId.action ? `${toastWithId.message}. ${toastWithId.action.label} button available.` : toastWithId.message,
      );
    },
    [],
  );

  const runAction = useCallback(() => {
    const action = current.current?.action;
    close(false);
    action?.onPress();
  }, [close]);

  const dismiss = useCallback(() => close(true), [close]);

  // WCAG 2.2.1 Timing adjustable: someone navigating by swipes needs longer than
  // 8 s to reach "Undo", so with a screen reader on, Undo toasts do not time out.
  const persistent = screenReader && !!toast?.action;

  useEffect(() => {
    if (!toast || persistent) return;
    const timer = setTimeout(() => close(true), toast.action ? DURATION_WITH_ACTION_MS : DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, persistent, close]);

  const value = useMemo(() => ({ toast, show, runAction, dismiss, persistent }), [toast, show, runAction, dismiss, persistent]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}

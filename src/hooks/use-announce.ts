import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Feedback for screen-reader users (D8/D10): when something changes that a
 * sighted user would notice ("20 results", "No connection"), say it out loud.
 * Android also has accessibilityLiveRegion; iOS needs an explicit announcement.
 */
export function useAnnounce(message: string | null | undefined) {
  useEffect(() => {
    if (message) AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
}

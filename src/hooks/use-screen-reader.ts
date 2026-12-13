import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** True while TalkBack / VoiceOver is on. Updates when the user turns it on or off. */
export function useScreenReaderEnabled(): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isScreenReaderEnabled()
      .then((value) => active && setEnabled(value))
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setEnabled);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return enabled;
}

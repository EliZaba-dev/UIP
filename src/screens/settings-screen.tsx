import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DATA_SOURCE } from '@/api/museum';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { InlineNotice } from '@/components/inline-notice';
import { Screen } from '@/components/screen';
import { SettingRow } from '@/components/setting-row';
import { Spacing } from '@/constants/theme';
import { useSettings } from '@/hooks/use-settings';

/**
 * Settings tab (C5, D11). Its own tab, not a hidden menu: Raili dislikes
 * getting lost in menus, and Mikko can switch the data saver on with one thumb
 * when the bus leaves Wi-Fi behind. The VIEW in MVVM: no SQL here (C6).
 */
export function SettingsScreen() {
  const { settings, setSetting, saveFailed } = useSettings();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {saveFailed && (
          <InlineNotice
            tone="error"
            title="Your choice could not be stored"
            message="It works now, but the app may forget it after a restart. Try switching it again."
          />
        )}

        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            Reading
          </AppText>
          <SettingRow
            title="High contrast"
            description="Black text on white (or white on black) and thicker outlines."
            value={settings.highContrast}
            onChange={(value) => setSetting('highContrast', value)}
          />
          <AppText variant="body" tone="secondary">
            Text size follows your phone’s font size setting. The app works at the largest size.
          </AppText>
        </View>

        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            Mobile data
          </AppText>
          <SettingRow
            title="Data saver"
            description="Pictures in the result list load only when you tap “Show picture”. Each picture is about 100–550 KB."
            value={settings.dataSaver}
            onChange={(value) => setSetting('dataSaver', value)}
          />
        </View>

        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            About the data
          </AppText>
          <AppText variant="body">
            All artworks, facts and pictures come from the {DATA_SOURCE.name}. They are {DATA_SOURCE.licence}: free for
            anyone to use. The app needs no account, and your settings and last search are stored only on this phone.
          </AppText>
          <AppButton
            label="Open the museum’s data page"
            icon="open-outline"
            accessibilityHint="Opens a web page in a browser"
            onPress={() => void WebBrowser.openBrowserAsync(DATA_SOURCE.url).catch(() => undefined)}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.l,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.m,
  },
});

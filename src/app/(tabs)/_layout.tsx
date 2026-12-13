import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { Text, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { IconName } from "@/components/app-button";
import { Type } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { tabBarHeight } from "@/lib/layout";

type TabSpec = {
  name: string;
  title: string;
  header: string;
  icon: IconName;
  iconActive: IconName;
  hint: string;
};

const TABS: TabSpec[] = [
  { name: "index", title: "Search", header: "Search artworks", icon: "search-outline", iconActive: "search", hint: "Find artworks" },
  { name: "saved", title: "Saved", header: "Saved works", icon: "bookmark-outline", iconActive: "bookmark", hint: "Your saved artworks, also without a network" },
  { name: "settings", title: "Settings", header: "Settings", icon: "settings-outline", iconActive: "settings", hint: "High contrast and data saver" },
];

/**
 * D1: bottom tabs, each with an icon AND a word.
 * - Bottom: in reach of Mikko's thumb when he holds the phone in one hand.
 * - Words: Raili never has to guess what an icon means (no mystery meat).
 * - The active tab differs by a filled icon and bold text, not by colour alone.
 */
export default function TabLayout() {
  const { colors, borderWidth } = useTheme();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelPosition: "below-icon",
        tabBarStyle: {
          height: tabBarHeight(fontScale, insets.bottom),
          paddingTop: 6,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: borderWidth,
        },
        headerTitleStyle: {
          fontSize: Type.heading.fontSize,
          fontWeight: Type.heading.fontWeight,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            headerTitle: tab.header,
            tabBarAccessibilityLabel: `${tab.title} tab. ${tab.hint}`,
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? tab.iconActive : tab.icon} size={26} color={String(color)} />
            ),
            tabBarLabel: ({ color, focused }) => (
              <Text
                // Tab words may grow to 1.6x: beyond that "Settings" no longer fits
                // and would be cut to "Sett…". Screen content is never capped.
                maxFontSizeMultiplier={1.6}
                numberOfLines={1}
                style={{ color, fontSize: 15, fontWeight: focused ? "700" : "500" }}
              >
                {tab.title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

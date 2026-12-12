import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { Text, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Type } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { tabBarHeight } from "@/lib/layout";

/**
 * D1: bottom tabs, each with an icon AND a word.
 * - Bottom: in reach of Mikko's thumb when he holds the phone in one hand.
 * - Words: Raili never has to guess what an icon means (no mystery meat).
 * Only Search exists for now; Saved and Settings are added here later.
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
      <Tabs.Screen
        name="index"
        options={{
          title: "Search",
          headerTitle: "Search artworks",
          tabBarAccessibilityLabel: "Search tab. Find artworks",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "search" : "search-outline"}
              size={26}
              color={String(color)}
            />
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text
              // Tab words may grow to 1.6x; beyond that they would be cut off.
              maxFontSizeMultiplier={1.6}
              numberOfLines={1}
              style={{ color, fontSize: 15, fontWeight: focused ? "700" : "500" }}
            >
              Search
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}

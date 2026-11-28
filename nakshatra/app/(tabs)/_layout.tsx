import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "../../src/lib/theme";

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 11, fontWeight: focused ? "700" : "500", color: focused ? colors.brass : colors.mist }}>
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.tealDeep },
        headerTintColor: colors.white,
        tabBarStyle: { backgroundColor: colors.tealDeep, borderTopColor: "rgba(255,255,255,0.08)" },
        tabBarActiveTintColor: colors.brass,
        tabBarInactiveTintColor: "rgba(255,255,255,0.55)",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Nakshatra",
          tabBarLabel: "Home",
          tabBarIcon: ({ focused }) => <TabIcon label="✦" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="chart"
        options={{
          title: "Cast kundli",
          tabBarLabel: "Chart",
          tabBarIcon: ({ focused }) => <TabIcon label="◎" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="pricing"
        options={{
          title: "Credits",
          tabBarLabel: "Buy",
          tabBarIcon: ({ focused }) => <TabIcon label="₹" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

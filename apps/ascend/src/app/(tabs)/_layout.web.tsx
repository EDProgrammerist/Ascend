import { Tabs } from 'expo-router';
import { Sun, LayoutGrid, ChartColumn, UserRound } from 'lucide-react-native';
import { c, fonts, dims, gap } from '@/components/theme';
const tabs = [
  ['today', 'Today', Sun],
  ['habits', 'Habits', LayoutGrid],
  ['insights', 'Insights', ChartColumn],
  ['profile', 'Profile', UserRound],
] as const;
export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: dims.tab,
          backgroundColor: c.white,
          paddingVertical: gap.sm,
          borderTopColor: c.line,
        },
        tabBarLabelStyle: { fontFamily: fonts.heavy, paddingBottom: gap.sm },
        tabBarActiveTintColor: c.clay,
        tabBarInactiveTintColor: c.soft,
      }}
    >
      {tabs.map(([name, title, Icon]) => (
        <Tabs.Screen
          name={name}
          key={name}
          options={{ title, tabBarIcon: ({ color }) => <Icon color={color} size={dims.icon} /> }}
        />
      ))}
    </Tabs>
  );
}

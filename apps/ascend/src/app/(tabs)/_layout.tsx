import { NativeTabs } from 'expo-router/native-tabs';
import { c } from '@/components/theme';
const tabs = [
  ['today', 'Today', 'sun.max', 'sun.max.fill', 'wb_sunny'],
  ['habits', 'Habits', 'square.grid.2x2', 'square.grid.2x2.fill', 'grid_view'],
  ['insights', 'Insights', 'chart.bar', 'chart.bar.fill', 'bar_chart'],
  ['profile', 'Profile', 'person', 'person.fill', 'person'],
] as const;
export default function Tabs() {
  return (
    <NativeTabs tintColor={c.clay} indicatorColor={c.pink}>
      {tabs.map(([name, label, sf, selected, md]) => (
        <NativeTabs.Trigger name={name} key={name}>
          <NativeTabs.Trigger.Icon sf={{ default: sf, selected }} md={md} />
          <NativeTabs.Trigger.Label>{label}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}

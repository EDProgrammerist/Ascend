import { useState } from 'react';
import { View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { ArrowRight } from 'lucide-react-native';
import { s, c } from '@/components/theme';
import { Page, Button, Tap, T, Tile, Tick } from '@/components/ui';
import { useDiary } from '@/lib/store';
import { suggestions, template } from '@/lib/model';
export default function Start() {
  const { data, update, feedback, today } = useDiary();
  const [picked, choose] = useState<number[]>([]);
  function finish(indices: number[]) {
    const habits = indices.map((i) => template(i, randomUUID(), today));
    update((d) => ({ ...d, onboarded: true, habits }));
    feedback(true);
  }
  return (
    <Page
      footer={
        <>
          <Button
            title={
              picked.length
                ? 'Start with ' + picked.length + (picked.length === 1 ? ' habit' : ' habits')
                : 'Choose a habit'
            }
            icon={ArrowRight}
            disabled={!picked.length}
            onPress={() => finish(picked)}
          />
          <Button title="Start with a blank day" variant="plain" onPress={() => finish([])} />
        </>
      }
    >
      <View style={s.group}>
        <T v="display">Hi, {data.name}.</T>
        <T v="sub">What would you like to do each day?</T>
        <T color={c.soft}>Pick a few to try. You can change the days and goals or add your own later.</T>
      </View>
      <View style={s.group}>
        {suggestions.map(([name, icon, tone, period, target, unit], i) => {
          const selected = picked.includes(i);
          return (
            <Tap
              key={name}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              style={[s.card, s.row, selected && { borderColor: c.clay, backgroundColor: c.glow }]}
              onPress={() => {
                feedback();
                choose(selected ? picked.filter((v) => v !== i) : [...picked, i]);
              }}
            >
              <Tile item={{ icon, tone }} />
              <View style={s.flex}>
                <T v="label">{name}</T>
                <T color={c.soft} v="small">
                  {period}
                  {target > 1 ? ' · ' + target + ' ' + unit : ''}
                </T>
              </View>
              <Tick checked={selected} />
            </Tap>
          );
        })}
      </View>
    </Page>
  );
}

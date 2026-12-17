import { View } from 'react-native';
import { router } from 'expo-router';
import { Check, ChevronRight, Minus, Plus } from 'lucide-react-native';
import { s, c, dims as d, gap as g, tones, radius as r } from './theme';
import { T, Tap, Tick, Tile, IconButton } from './ui';
import { type Habit, active, count, done, latest, record, rule, schedule, timeText } from '@/lib/model';
import { useDiary } from '@/lib/store';
export const openHabit = (id: string, key?: string) =>
  router.push({ pathname: '/habit', params: { id, ...(key ? { key } : {}) } });
export const addHabit = () => router.push('/edit');
export function Controls({ item: h, day }: { item: Habit; day: string }) {
  const { edit, feedback, today } = useDiary();
  const n = count(h, day),
    target = rule(h, day)!.target,
    checked = done(h, day);
  const [bg, fg] = tones[h.tone];
  function set(next: number) {
    edit(h.id, (v) => record(v, day, next, today));
    feedback(next === target);
  }
  if (target === 1)
    return (
      <Tap
        label={h.name + ', ' + (checked ? 'undo completion' : 'mark complete')}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        style={s.circle}
        onPress={() => set(checked ? 0 : 1)}
      >
        <Tick checked={checked} tone={h.tone} />
      </Tap>
    );
  return (
    <View style={[s.row, { gap: 0 }]}>
      {n > 0 && (
        <IconButton
          icon={Minus}
          label={'Subtract one from ' + h.name}
          color={fg}
          fill="transparent"
          onPress={() => set(n - 1)}
        />
      )}
      {checked ? (
        <View style={[s.circle, { backgroundColor: fg }]}>
          <Check color={c.white} size={d.icon} />
        </View>
      ) : (
        <IconButton
          icon={Plus}
          label={'Add one to ' + h.name}
          fill={bg}
          color={fg}
          onPress={() => set(n + 1)}
        />
      )}
    </View>
  );
}
export function HabitRow({ item: h, day }: { item: Habit; day?: string }) {
  const p = day ? rule(h, day)! : latest(h);
  const n = day ? count(h, day) : 0;
  const check = day && done(h, day);
  const sub = day
    ? [
        p.target > 1 ? n + ' / ' + p.target + ' ' + p.unit : '',
        h.reminder !== null ? timeText(h.reminder) : h.period,
      ]
        .filter(Boolean)
        .join('  ·  ')
    : active(h)
      ? schedule(p.days)
      : 'Archived';
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: c.white,
          borderRadius: r.lg,
          paddingLeft: g.md,
          paddingRight: g.sm,
          paddingVertical: g.md,
          gap: g.xs,
          borderWidth: 1,
          borderColor: c.line,
        },
      ]}
    >
      <Tap
        style={[s.row, s.flex]}
        label={h.name + ', ' + sub + ', details'}
        onPress={() => openHabit(h.id, day)}
      >
        <Tile item={h} />
        <View style={[s.flex, { gap: g.xxs }]}>
          <T v="label" style={check ? { textDecorationLine: 'line-through', color: c.soft } : undefined}>
            {h.name}
          </T>
          <T v="small" weight="bold" color={c.soft}>
            {sub}
          </T>
        </View>
        {!day && <ChevronRight size={d.icon} color={c.soft} />}
      </Tap>
      {day && <Controls item={h} day={day} />}
    </View>
  );
}

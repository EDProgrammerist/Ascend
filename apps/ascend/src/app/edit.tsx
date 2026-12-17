import { useState } from 'react';
import { Platform, Switch, View, Linking } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Bell } from 'lucide-react-native';
import { c, s, tones, dims as d, gap as g, radius as r } from '@/components/theme';
import {
  Page,
  T,
  Button,
  Field,
  Tap,
  icons,
  iconNames,
  toneNames,
  Chip,
  Msg,
  Tile,
} from '@/components/ui';
import Clock from '@/components/clock';
import { useDiary } from '@/lib/store';
import {
  active,
  days,
  daily,
  latest,
  periods,
  type Period,
  type Habit,
  revise,
  dayNumber,
  count,
} from '@/lib/model';
import { request } from '@/lib/alerts';
export default function Edit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, update, feedback, today } = useDiary();
  const old = data.habits.find((h) => h.id === id);
  const plan = old && latest(old);
  const [name, setName] = useState(old?.name ?? ''),
    [icon, choose] = useState(old?.icon ?? 0),
    [tone, tint] = useState(old?.tone ?? 0),
    [period, setPeriod] = useState<Period>(old?.period ?? 'Anytime');
  const [ds, week] = useState(plan?.days ?? daily),
    [target, goal] = useState(String(plan?.target ?? 1)),
    [unit, setUnit] = useState(plan?.unit ?? ''),
    [multiple, setMultiple] = useState((plan?.target ?? 1) > 1);
  const [reminder, remind] = useState<number | null>(old?.reminder ?? null),
    [error, warn] = useState(''),
    [saving, wait] = useState(false),
    [denied, setDenied] = useState(false);
  async function save() {
    if (saving) return;
    const n = multiple ? Number(target) : 1;
    if (!name.trim()) return warn('Give this habit a name.');
    if (!ds.length) return warn('Pick at least one day.');
    if (multiple && (!Number.isInteger(n) || n < 2 || n > 999))
      return warn('Use a goal between 2 and 999.');
    if (multiple && !unit.trim()) return warn('Add a unit, such as pages or glasses.');
    if (old && count(old, today) && !ds.includes(dayNumber(today)))
      return warn('Undo today’s check-in before removing this weekday.');
    if (old && count(old, today) > n) return warn('Reduce today’s count before lowering this goal.');
    const p = { target: n, unit: multiple ? unit.trim() : '', days: ds, from: today };
    const h: Habit = {
      ...old,
      id: old?.id ?? randomUUID(),
      name: name.trim(),
      icon,
      tone,
      reminder,
      period,
      logs: old?.logs ?? {},
      notes: old?.notes ?? {},
      plans: old ? revise(old, p).plans : [p],
    };
    const next = old ? data.habits.map((v) => (v.id === old.id ? h : v)) : [...data.habits, h];
    if (
      next
        .filter((x) => active(x) && x.reminder !== null)
        .reduce((n, x) => n + (latest(x).days.length === 7 ? 1 : latest(x).days.length), 0) > 60
    )
      return warn('Too many scheduled alerts. Turn one off or use a daily reminder.');
    wait(true);
    try {
      if (reminder !== null && !(await request())) {
        setDenied(true);
        warn('Notifications are off. Allow them in Settings or switch off the reminder.');
        return;
      }
      update((a) => ({ ...a, habits: next }), true);
      feedback(true);
      router.back();
    } catch {
      warn('Couldn’t set a reminder. Check device permissions and try again.');
    } finally {
      wait(false);
    }
  }
  return (
    <Page
      title={old ? 'Edit habit' : 'New habit'}
      back
      footer={
        <>
          <Msg text={error} />
          {denied && reminder !== null && (
            <Button title="Open settings" variant="plain" onPress={() => Linking.openSettings()} />
          )}
          <Button title={old ? 'Save changes' : 'Create habit'} onPress={save} disabled={saving} />
        </>
      }
    >
      <View style={s.row}>
        <Tile item={{ tone, icon }} />
        <View style={s.flex}>
          <Field
            placeholder="Habit name"
            accessibilityLabel="Habit name"
            value={name}
            onChangeText={setName}
            maxLength={44}
          />
        </View>
      </View>
      <View style={s.column}>
        <T v="label">Icon and color</T>
        <View style={s.wrap}>
          {icons.map((Icon, i) => (
            <Tap
              key={i}
              label={iconNames[i]}
              accessibilityState={{ selected: icon === i }}
              onPress={() => choose(i)}
              style={[
                s.circle,
                {
                  borderRadius: r.sm,
                  backgroundColor: icon === i ? tones[tone][0] : c.white,
                  borderWidth: 1,
                  borderColor: icon === i ? tones[tone][1] : c.line,
                },
              ]}
            >
              <Icon color={icon === i ? tones[tone][1] : c.soft} size={d.icon} />
            </Tap>
          ))}
        </View>
        <View style={[s.spread, { gap: 0 }]}>
          {tones.map(([bg, fg], i) => (
            <Tap
              key={i}
              label={toneNames[i]}
              accessibilityState={{ selected: i === tone }}
              onPress={() => tint(i)}
              style={[
                s.circle,
                { backgroundColor: bg, borderColor: fg, borderWidth: i === tone ? 2 : 0 },
              ]}
            >
              {tone === i && <Check color={fg} size={d.icon} />}
            </Tap>
          ))}
        </View>
      </View>
      <View style={s.column}>
        <View style={s.spread}>
          <T v="label">Repeat</T>
          <Tap
            style={[s.center, { minHeight: d.touch }]}
            onPress={() => week(ds.length === 7 ? [0, 1, 2, 3, 4] : daily)}
          >
            <T color={c.clay} weight="heavy">
              {ds.length === 7 ? 'Weekdays only' : 'Select all'}
            </T>
          </Tap>
        </View>
        <View style={{ flexDirection: 'row', gap: g.xs }}>
          {days.map((label, i) => {
            const on = ds.includes(i);
            return (
              <Tap
                style={[
                  s.flex,
                  s.center,
                  { minHeight: d.touch, borderRadius: r.sm, backgroundColor: on ? c.ink : c.sand },
                ]}
                key={label}
                label={label}
                accessibilityState={{ selected: on }}
                onPress={() => week(on ? ds.filter((v) => v !== i) : [...ds, i].sort())}
              >
                <T v="caption" weight="heavy" color={on ? c.white : c.soft}>
                  {label}
                </T>
              </Tap>
            );
          })}
        </View>
        {old && (
          <T v="caption" color={c.soft}>
            Schedule and goal changes apply from today.
          </T>
        )}
      </View>
      <View style={s.column}>
        <T v="label">Time of day</T>
        <View style={s.wrap}>
          {periods.map((v) => (
            <Chip key={v} label={v} selected={v === period} onPress={() => setPeriod(v)} />
          ))}
        </View>
      </View>
      <View style={s.column}>
        <T v="label">Daily goal</T>
        <View style={s.wrap}>
          <Chip label="Once" selected={!multiple} onPress={() => setMultiple(false)} />
          <Chip
            label="Count a goal"
            selected={multiple}
            onPress={() => {
              setMultiple(true);
              if (target === '1') goal('2');
            }}
          />
        </View>
        {multiple && (
          <View style={s.row}>
            <View style={{ width: 90 }}>
              <Field
                title="Target"
                keyboardType="number-pad"
                value={target}
                maxLength={3}
                onChangeText={(t) => goal(t.replace(/\D/g, ''))}
              />
            </View>
            <View style={s.flex}>
              <Field
                title="Unit"
                value={unit}
                placeholder="e.g. glasses"
                onChangeText={setUnit}
                maxLength={16}
              />
            </View>
          </View>
        )}
      </View>
      {Platform.OS !== 'web' && (
        <View style={s.column}>
          <View style={s.row}>
            <Bell color={c.clay} size={d.icon} />
            <T v="label" style={s.flex}>
              Reminder
            </T>
            <Switch
              accessibilityLabel="Reminder"
              trackColor={{ true: c.clay }}
              value={reminder !== null}
              onValueChange={(on) => {
                warn('');
                remind(on ? (period === 'Evening' ? 1140 : period === 'Afternoon' ? 840 : 540) : null);
              }}
            />
          </View>
          {reminder !== null && (
            <View style={s.spread}>
              <T style={s.flex} v="small" color={c.soft}>
                On scheduled days, in local time
              </T>
              <Clock minutes={reminder} set={remind} />
            </View>
          )}
        </View>
      )}
    </Page>
  );
}

import { useState } from 'react';
import { View, Platform, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react-native';
import { useDiary } from '@/lib/store';
import {
  active,
  archive,
  restore,
  rule,
  latest,
  count,
  due,
  pretty,
  schedule,
  streaks,
  timeText,
} from '@/lib/model';
import { s, c } from '@/components/theme';
import { Tile, Page, T, Row, Button, Field, IconButton } from '@/components/ui';
import { Controls } from '@/components/routine';
import { Calendar } from '@/components/calendar';
export default function HabitDetails() {
  const { id, key } = useLocalSearchParams<{ id: string; key?: string }>();
  const { data, today, edit, update, feedback } = useDiary();
  const h = data.habits.find((t) => t.id === id);
  const initial =
    h && key && key <= today && key >= h.plans[0].from && /^\d{4}-\d\d-\d\d$/.test(key) ? key : today;
  const [selected, pick] = useState(initial),
    [month, move] = useState(initial);
  if (!h)
    return (
      <Page back title="Habit">
        <T>This habit is no longer available.</T>
      </Page>
    );
  const p = rule(h, selected),
    stats = streaks(h, today),
    can = due(h, selected);
  const isActive = active(h);
  function remove() {
    const run = () => {
      update((v) => ({ ...v, habits: v.habits.filter((i) => i.id !== id) }), true);
      router.back();
    };
    const message = 'This permanently removes the habit, all check-ins and notes.';
    if (Platform.OS === 'web') {
      if (window.confirm(message)) run();
    } else
      Alert.alert('Delete this habit?', message, [
        { text: 'Keep habit', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: run },
      ]);
  }
  return (
    <Page
      back
      title="Habit details"
      action={
        isActive ? (
          <IconButton
            label="Edit habit"
            icon={Pencil}
            onPress={() => router.push({ pathname: '/edit', params: { id } })}
          />
        ) : null
      }
    >
      <View style={s.row}>
        <Tile item={h} />
        <View style={s.flex}>
          <T v="section">{h.name}</T>
          <T v="small" color={c.soft}>
            {schedule(latest(h).days)}
            {isActive ? ' · ' + (h.reminder === null ? h.period : timeText(h.reminder)) : ''}
          </T>
        </View>
      </View>
      <View style={[s.card, s.spread]}>
        {[
          ['Current streak', stats.current],
          ['Best streak', stats.best],
          ['Completions', stats.total],
        ].map(([title, n]) => (
          <View key={title} style={[s.center, s.flex]}>
            <T v="section">{n}</T>
            <T v="caption" color={c.soft} style={s.mid}>
              {title}
            </T>
          </View>
        ))}
      </View>
      <View style={s.group}>
        <T v="sub">Check-in history</T>
        <Calendar
          habits={[h]}
          today={today}
          min={h.plans[0].from}
          selected={selected}
          month={month}
          onMove={(v) => {
            move(v);
            pick(v < h.plans[0].from ? h.plans[0].from : v);
          }}
          onPick={(k) => {
            pick(k);
            feedback();
          }}
        />
      </View>
      <View style={s.card}>
        <View style={s.row}>
          <View style={s.flex}>
            <T v="label">{selected === today ? 'Today' : pretty(selected)}</T>
            <T color={c.soft} v="small">
              {can && p
                ? p.target === 1
                  ? count(h, selected)
                    ? 'Completed'
                    : 'Not done yet'
                  : count(h, selected) + ' of ' + p.target + ' ' + p.unit
                : 'Rest day'}
            </T>
          </View>
          {can && <Controls item={h} day={selected} />}
        </View>
        {(can || !!h.notes[selected]) && (
          <Field
            title="Daily note"
            value={h.notes[selected] ?? ''}
            multiline
            maxLength={500}
            placeholder="How did it go?"
            onChangeText={(text) =>
              edit(h.id, (v) => {
                const notes = { ...v.notes };
                if (text) notes[selected] = text;
                else delete notes[selected];
                return { ...v, notes };
              })
            }
          />
        )}
      </View>
      <View style={s.group}>
        <Row
          icon={isActive ? Archive : ArchiveRestore}
          title={isActive ? 'Archive habit' : 'Restore habit'}
          note={
            isActive
              ? 'Pause reminders and keep your history.'
              : 'Resume the previous schedule from today.'
          }
          onPress={() => {
            edit(h.id, (v) => (isActive ? archive(v, today) : restore(v, today)), true);
            router.back();
          }}
        />
        <Button variant="danger" title="Delete habit" icon={Trash2} onPress={remove} />
      </View>
    </Page>
  );
}

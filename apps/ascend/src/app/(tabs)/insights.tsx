import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, ChevronRight } from 'lucide-react-native';
import { pretty, progress, range, shift, streaks, dayNumber, days } from '@/lib/model';
import { useDiary } from '@/lib/store';
import { c, s, dims as d, gap as g, radius as r } from '@/components/theme';
import { Chip, Empty, Page, T, Tap, Tile } from '@/components/ui';
import { Calendar } from '@/components/calendar';
import { addHabit, openHabit } from '@/components/routine';
export default function Insights() {
  const {
    data: { habits, created },
    today,
  } = useDiary();
  const [month, move] = useState(today),
    [selected, pick] = useState(today),
    [n, setN] = useState(7);
  const keys = Array.from({ length: n }, (_, i) => shift(today, 1 - n + i));
  const summary = range(habits, keys);
  const day = progress(habits, selected);
  if (!habits.length)
    return (
      <Page tab title="Insights">
        <Empty
          title="Your first check-in"
          detail="Add a habit to start a calendar of your progress."
          action="Add a habit"
          onPress={addHabit}
        />
      </Page>
    );
  return (
    <Page tab title="Insights">
      <View style={s.row}>
        {[7, 30].map((v) => (
          <Chip key={v} label={'Last ' + v + ' days'} selected={n === v} onPress={() => setN(v)} />
        ))}
      </View>
      <View style={s.card}>
        <T v="small" color={c.soft} weight="heavy">
          Completion rate
        </T>
        <View style={s.spread}>
          <T v="display">{summary.total ? summary.percent + '%' : '—'}</T>
          <T color={c.soft} weight="bold" v="small">
            {summary.completed} of {summary.total} planned
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: n === 7 ? g.md : 2 }}>
          {summary.rows.map((p, i) => (
            <Tap
              key={keys[i]}
              label={pretty(keys[i]) + ', ' + p.completed + ' of ' + p.total}
              disabled={keys[i] < created}
              onPress={() => {
                move(keys[i]);
                pick(keys[i]);
              }}
              style={[s.flex, { gap: g.xs, alignItems: 'center' }]}
            >
              <View
                style={{
                  height: 88,
                  width: '100%',
                  justifyContent: 'flex-end',
                  backgroundColor: p.total ? c.sand : c.paper,
                  borderRadius: r.sm,
                }}
              >
                <View
                  style={{
                    width: '100%',
                    height: (p.percent + '%') as `${number}%`,
                    backgroundColor: c.rose,
                    borderRadius: r.sm,
                  }}
                />
              </View>
              {n === 7 && (
                <T v="tiny" color={c.soft} weight="bold">
                  {days[dayNumber(keys[i])].slice(0, 2)}
                </T>
              )}
            </Tap>
          ))}
        </View>
        {n === 30 && (
          <View style={s.spread}>
            <T v="caption" color={c.soft}>
              {pretty(keys[0], { month: 'short', day: 'numeric' })}
            </T>
            <T v="caption" color={c.soft}>
              Today
            </T>
          </View>
        )}
      </View>
      <View style={s.column}>
        <T v="section">Calendar</T>
        <Calendar
          habits={habits}
          min={created}
          today={today}
          selected={selected}
          month={month}
          onPick={pick}
          onMove={(v) => {
            move(v);
            pick(v < created ? created : v);
          }}
        />
        <Tap
          style={[s.spread, { padding: g.lg, borderRadius: r.md, backgroundColor: c.sand }]}
          onPress={() =>
            router.navigate({ pathname: '/today', params: { day: selected === today ? '' : selected } })
          }
        >
          <View style={s.flex}>
            <T v="label">{pretty(selected)}</T>
            <T v="small" color={c.soft}>
              {day.total ? day.completed + ' of ' + day.total + ' complete' : 'No habits planned'}
            </T>
          </View>
          <ArrowRight color={c.ink} size={d.icon} />
        </Tap>
      </View>
      <View style={s.column}>
        <T v="section">By habit</T>
        {habits.map((h) => {
          const stats = streaks(h, today),
            p = range([h], keys);
          return (
            <Tap key={h.id} onPress={() => openHabit(h.id)} style={[s.row, { paddingVertical: g.sm }]}>
              <Tile item={h} small />
              <View style={s.flex}>
                <T weight="heavy">{h.name}</T>
                <T v="caption" color={c.soft}>
                  {stats.current} in a row · Best {stats.best}
                </T>
              </View>
              <T weight="heavy">{p.total ? p.percent + '%' : '—'}</T>
              <ChevronRight size={d.small} color={c.soft} />
            </Tap>
          );
        })}
        <T v="small" color={c.soft}>
          Rates count completed goals on scheduled days. Streaks skip rest days and stay open until the
          end of today.
        </T>
      </View>
    </Page>
  );
}

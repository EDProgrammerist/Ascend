import { useState } from 'react';
import { Image, View } from 'react-native';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Check } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useDiary } from '@/lib/store';
import {
  type Habit,
  date,
  done,
  due,
  iso,
  periods,
  pretty,
  progress,
  shift,
  week,
  letters,
} from '@/lib/model';
import { c, dims as d, s, gap as g, radius as r } from '@/components/theme';
import { Page, Empty, IconButton, T, Tap, heart, Meter, Button } from '@/components/ui';
import { addHabit, HabitRow } from '@/components/routine';
function order(h: Habit) {
  return h.reminder ?? [870, 480, 810, 1140][periods.indexOf(h.period)];
}
export default function Today() {
  const { today, data, feedback } = useDiary();
  const { day } = useLocalSearchParams<{ day?: string }>();
  const key =
    day && /^\d{4}-\d\d-\d\d$/.test(day) && day <= today && iso(date(day)) === day ? day : today;
  const pick = (value: string) => {
    feedback();
    router.setParams({ day: value === today ? '' : value });
  };
  const [hide, toggle] = useState(false);
  const { habits } = data;
  const list = habits.filter((h) => due(h, key)).sort((a, b) => order(a) - order(b));
  const { completed, total } = progress(habits, key),
    finished = completed === total && total > 0;
  const chosen = week(key),
    isToday = today === key;
  const hour = new Date().getHours(),
    greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const earliest = habits.reduce((d, h) => (h.plans[0].from < d ? h.plans[0].from : d), data.created);
  const shown = list.filter((h) => !hide || !done(h, key));
  return (
    <Page tab>
      <View style={[s.spread, { paddingTop: g.sm }]}>
        <View style={s.flex}>
          <T color={c.soft} v="body" weight="bold" numberOfLines={1}>
            {isToday ? greeting + ', ' + data.name : pretty(key, { weekday: 'long' })}
          </T>
          <T v="display" accessibilityRole="header">
            {isToday ? 'Today' : pretty(key, { month: 'long', day: 'numeric' })}
          </T>
        </View>
        {isToday ? (
          <Tap
            label="Open calendar"
            style={[
              s.row,
              {
                backgroundColor: c.white,
                borderRadius: r.round,
                paddingHorizontal: g.lg,
                minHeight: d.touch,
                gap: g.sm,
                borderColor: c.line,
                borderWidth: 1,
              },
            ]}
            onPress={() => router.navigate('/insights')}
          >
            <CalendarDays size={d.small} color={c.ink} />
            <T weight="heavy" v="small">
              {pretty(key, { month: 'short', day: 'numeric' })}
            </T>
          </Tap>
        ) : (
          <Button variant="soft" title="Today" onPress={() => pick(today)} />
        )}
      </View>
      <View style={{ gap: g.xs }}>
        {!isToday || earliest < chosen[0] ? (
          <View style={s.spread}>
            <IconButton
              icon={ChevronLeft}
              label="Previous week"
              disabled={earliest >= chosen[0]}
              onPress={() => pick(shift(key, -7) < earliest ? earliest : shift(key, -7))}
            />
            <T weight="bold">
              {pretty(chosen[0], { month: 'short', day: 'numeric' })} –{' '}
              {pretty(chosen[6], { month: 'short', day: 'numeric' })}
            </T>
            <IconButton
              label="Next week"
              icon={ChevronRight}
              disabled={chosen[6] >= today}
              onPress={() => pick(shift(key, 7) > today ? today : shift(key, 7))}
            />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: g.xs }}>
          {chosen.map((k, i) => {
            const selected = k === key,
              p = progress(habits, k),
              all = p.total > 0 && p.total === p.completed;
            return (
              <Tap
                key={k}
                label={pretty(k)}
                disabled={k > today || k < earliest}
                accessibilityState={{ selected, disabled: k > today || k < earliest }}
                onPress={() => pick(k)}
                style={[
                  s.center,
                  s.flex,
                  {
                    paddingVertical: g.sm,
                    gap: g.xs,
                    borderRadius: r.md,
                    backgroundColor: selected ? c.ink : 'transparent',
                  },
                ]}
              >
                <T v="caption" weight="heavy" color={selected ? c.pink : c.soft}>
                  {letters[i]}
                </T>
                <T v="label" color={selected ? c.white : c.ink}>
                  {date(k).getDate()}
                </T>
                <View style={[s.center, { height: g.sm }]}>
                  {all ? (
                    <Check size={13} color={selected ? c.white : c.clay} strokeWidth={3} />
                  ) : (
                    <View
                      style={{
                        height: 5,
                        width: 5,
                        borderRadius: r.round,
                        backgroundColor: selected
                          ? c.pink
                          : p.completed
                            ? c.rose
                            : k === today
                              ? c.clay
                              : 'transparent',
                      }}
                    />
                  )}
                </View>
              </Tap>
            );
          })}
        </View>
      </View>
      {total > 0 ? (
        <>
          <View
            style={{
              backgroundColor: c.pink,
              borderRadius: r.lg,
              padding: g.page,
              marginTop: g.xs,
              minHeight: 144,
              justifyContent: 'center',
            }}
          >
            <View style={{ width: '60%', gap: g.sm }}>
              <T color={c.clay} weight="heavy" v="small">
                {finished ? 'All done!' : isToday ? 'Daily progress' : 'Day in review'}
              </T>
              <T v="section">
                {completed} of {total} done
              </T>
              <Meter ratio={completed / total} />
              <T v="caption" weight="bold" color={c.ink}>
                {finished
                  ? 'Every goal checked off.'
                  : completed === 0
                    ? 'Ready for your first check-in.'
                    : Math.round((100 * completed) / total) + '% complete'}
              </T>
            </View>
            <Image
              source={heart}
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '43%',
                height: 165,
                resizeMode: 'contain',
                transform: [{ scaleX: -1 }],
              }}
            />
          </View>
          <View style={s.column}>
            <View style={s.spread}>
              <T v="section">{isToday ? 'My habits' : 'Habits'}</T>
              <View style={s.row}>
                {completed > 0 && (
                  <Tap onPress={() => toggle(!hide)} style={[s.center, { minHeight: d.touch }]}>
                    <T color={c.soft} v="small" weight="heavy">
                      {hide ? 'Show all' : 'Hide done'}
                    </T>
                  </Tap>
                )}
                {isToday && (
                  <IconButton
                    label="New habit"
                    icon={Plus}
                    fill={c.ink}
                    color={c.white}
                    onPress={addHabit}
                  />
                )}
              </View>
            </View>
            {shown.map((h) => (
              <HabitRow key={h.id} item={h} day={key} />
            ))}
            {!shown.length && (
              <Button variant="soft" title="Review completed habits" onPress={() => toggle(false)} />
            )}
          </View>
        </>
      ) : (
        <Empty
          title={isToday && !habits.length ? 'Make today your own' : 'Nothing scheduled'}
          detail={
            isToday
              ? 'Choose a habit you can make time for today.'
              : 'No habits were planned for this day.'
          }
          action={isToday ? 'Add a habit' : 'Back to today'}
          onPress={isToday ? addHabit : () => pick(today)}
        />
      )}
    </Page>
  );
}

import { useState } from 'react';
import { View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { c, s } from '@/components/theme';
import { Chip, Empty, Page, T, IconButton } from '@/components/ui';
import { addHabit, HabitRow } from '@/components/routine';
import { active, periods } from '@/lib/model';
import { useDiary } from '@/lib/store';
export default function Habits() {
  const {
    data: { habits },
  } = useDiary();
  const [archived, show] = useState(false);
  const filtered = habits.filter((h) => active(h) !== archived);
  return (
    <Page
      tab
      title="Habits"
      action={
        <IconButton label="New habit" icon={Plus} fill={c.ink} color={c.white} onPress={addHabit} />
      }
    >
      <View style={s.row}>
        {['Active', 'Archived'].map((label, i) => (
          <Chip key={label} label={label} selected={archived === !!i} onPress={() => show(!!i)} />
        ))}
      </View>
      {periods.map((p) => {
        const list = filtered.filter((h) => h.period === p);
        return list.length ? (
          <View style={s.column} key={p}>
            <T v="sub">{p}</T>
            {list.map((h) => (
              <HabitRow item={h} key={h.id} />
            ))}
          </View>
        ) : null;
      })}
      {!filtered.length && (
        <Empty
          title={archived ? 'No archived habits' : 'Your routine starts here'}
          detail={
            archived
              ? 'Archive a habit from its details to pause it and keep your history.'
              : 'Choose your first habit and the days you want to do it.'
          }
          action={archived ? undefined : 'New habit'}
          onPress={addHabit}
        />
      )}
    </Page>
  );
}

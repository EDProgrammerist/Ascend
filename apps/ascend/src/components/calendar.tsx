import { View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { type Habit, pretty, monthGrid, shift, date, letters, progress } from '@/lib/model';
import { c, s, radius as r, dims as d, gap as g } from './theme';
import { IconButton, T, Tap } from './ui';
export function Calendar({
  habits,
  selected,
  today,
  min,
  onPick,
  onMove,
  month,
}: {
  habits: Habit[];
  selected: string;
  today: string;
  min: string;
  month: string;
  onPick: (key: string) => void;
  onMove: (key: string) => void;
}) {
  const first = month.slice(0, 8) + '01',
    grid = monthGrid(first),
    next = shift(first, 32).slice(0, 8) + '01';
  return (
    <View style={s.group}>
      <View style={s.spread}>
        <IconButton
          label="Previous month"
          icon={ChevronLeft}
          disabled={min >= first}
          onPress={() => onMove(shift(first, -1))}
        />
        <T v="sub">{pretty(first, { month: 'long', year: 'numeric' })}</T>
        <IconButton
          label="Next month"
          icon={ChevronRight}
          disabled={next > today}
          onPress={() => onMove(next)}
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {letters.map((v, i) => (
          <T style={[s.flex, s.mid]} weight="heavy" v="caption" color={c.soft} key={i}>
            {v}
          </T>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {grid.map((k) => {
          const show = k >= first && k < next;
          const { completed, total } = progress(habits, k);
          const full = total > 0 && completed === total;
          return (
            <View style={{ width: '14.2857%', minHeight: d.touch }} key={k}>
              {show && (
                <Tap
                  label={pretty(k) + ', ' + completed + ' of ' + total + ' complete'}
                  accessibilityState={{ selected: k === selected }}
                  disabled={k > today || k < min}
                  onPress={() => onPick(k)}
                  style={[s.center, s.flex]}
                >
                  <View
                    style={[
                      s.center,
                      {
                        width: g.section + g.xs,
                        height: g.section + g.xs,
                        borderRadius: r.round,
                        borderWidth: k === selected ? 2 : 0,
                        borderColor: c.ink,
                        backgroundColor: full
                          ? c.clay
                          : completed
                            ? c.pink
                            : total
                              ? c.sand
                              : 'transparent',
                      },
                    ]}
                  >
                    <T
                      v="small"
                      weight={k === selected ? 'heavy' : 'bold'}
                      color={full ? c.white : total ? c.ink : c.soft}
                    >
                      {date(k).getDate()}
                    </T>
                  </View>
                </Tap>
              )}
            </View>
          );
        })}
      </View>
      <View style={[s.row, s.center]}>
        {[
          [c.clay, 'Complete'],
          [c.pink, 'Partial'],
          [c.sand, 'Planned'],
        ].map(([color, label]) => (
          <View key={label} style={[s.row, { gap: g.xs }]}>
            <View style={{ height: g.md, width: g.md, backgroundColor: color, borderRadius: r.round }} />
            <T color={c.soft} v="caption">
              {label}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}

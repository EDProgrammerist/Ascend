// Calendar keys are civil dates. Always shift at local noon to cross DST safely.
export const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
export const date = (key: string) => new Date(key + 'T12:00:00');
export function shift(key: string, n: number) {
  const d = date(key);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export const pretty = (
  key: string,
  options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' },
) => date(key).toLocaleDateString('en-US', options);
export const dayNumber = (key: string) => (date(key).getDay() + 6) % 7;
export const week = (key: string) => Array.from({ length: 7 }, (_, i) => shift(key, i - dayNumber(key)));
export const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const daily = [0, 1, 2, 3, 4, 5, 6];
export const periods = ['Anytime', 'Morning', 'Afternoon', 'Evening'] as const;
export type Period = (typeof periods)[number];
export type Rule = { from: string; days: number[]; target: number; unit: string };
export type Habit = {
  id: string;
  name: string;
  icon: number;
  tone: number;
  period: Period;
  reminder: number | null;
  plans: Rule[];
  logs: Record<string, number>;
  notes: Record<string, string>;
};
export type Journal = {
  name: string;
  habits: Habit[];
  onboarded: boolean;
  haptics: boolean;
  created: string;
};
export const fresh = (name: string): Journal => ({
  name,
  habits: [],
  onboarded: false,
  haptics: true,
  created: iso(),
});
export const latest = (h: Habit) => h.plans[h.plans.length - 1];
export const active = (h: Habit) => latest(h).days.length > 0;
export const rule = (h: Habit, key: string) => h.plans.findLast((p) => p.from <= key);
export const due = (h: Habit, key: string) => !!rule(h, key)?.days.includes(dayNumber(key));
export const count = (h: Habit, key: string) => h.logs[key] ?? 0;
export const done = (h: Habit, key: string) =>
  due(h, key) && count(h, key) >= (rule(h, key)?.target ?? 1);
export const schedule = (ds: number[]) =>
  !ds.length
    ? 'Archived'
    : ds.length === 7
      ? 'Every day'
      : ds.join() === '0,1,2,3,4'
        ? 'Weekdays'
        : ds.join() === '5,6'
          ? 'Weekends'
          : ds.map((d) => days[d]).join(', ');
export function timeText(m: number) {
  return (Math.floor(m / 60) % 12 || 12) + ':' + pad(m % 60) + (m >= 720 ? ' PM' : ' AM');
}
export const suggestions = [
  ['Drink water', 0, 3, 'Morning', 6, 'glasses'],
  ['Take a walk', 1, 2, 'Afternoon', 1, ''],
  ['Read before bed', 2, 4, 'Evening', 1, ''],
  ['Meditate', 3, 0, 'Morning', 1, ''],
  ['Stretch', 4, 1, 'Morning', 1, ''],
  ['Write in my journal', 5, 5, 'Evening', 1, ''],
  ['Focus session', 6, 4, 'Anytime', 1, ''],
  ['Call a friend', 7, 0, 'Evening', 1, ''],
] as const;
export function template(i: number, id: string, key = iso()): Habit {
  const [name, icon, tone, period, target, unit] = suggestions[i];
  return {
    id,
    name,
    icon,
    tone,
    period,
    reminder: null,
    logs: {},
    notes: {},
    plans: [{ from: key, target, unit, days: daily }],
  };
}
export function revise(h: Habit, p: Rule): Habit {
  const prev = latest(h);
  if (prev.days.join() === p.days.join() && prev.unit === p.unit && prev.target === p.target) return h;
  return { ...h, plans: [...h.plans.filter((v) => v.from < p.from), p] };
}
export function archive(h: Habit, key: string): Habit {
  // Keep a recorded check-in on the day of archiving.
  const from = count(h, key) || h.notes[key] ? shift(key, 1) : key;
  const prev = latest(h);
  const plans = h.plans.filter((p) => p.from < from);
  return { ...h, plans: [...plans, ...(!plans.length ? [prev] : []), { ...prev, from, days: [] }] };
}
export function restore(h: Habit, key: string): Habit {
  const prev = h.plans.findLast((p) => p.days.length > 0) ?? { ...latest(h), days: daily };
  return revise(h, { ...prev, from: key });
}
export function record(h: Habit, key: string, value: number, today = iso()): Habit {
  const p = rule(h, key);
  if (!p || !due(h, key) || key > today || !Number.isInteger(value)) return h;
  const logs = { ...h.logs };
  if (value <= 0) delete logs[key];
  else logs[key] = Math.min(value, p.target);
  return { ...h, logs };
}
export function progress(habits: Habit[], key: string) {
  const list = habits.filter((h) => due(h, key));
  const completed = list.filter((h) => done(h, key)).length;
  return {
    total: list.length,
    completed,
    percent: list.length ? Math.round((100 * completed) / list.length) : 0,
  };
}
export function streaks(h: Habit, today: string) {
  let current = 0,
    best = 0,
    total = 0;
  for (let k = h.plans[0].from; k <= today; k = shift(k, 1)) {
    if (!due(h, k)) continue;
    if (done(h, k)) {
      total++;
      current++;
      best = Math.max(best, current);
    } else if (k !== today) current = 0;
  }
  return { current, best, total };
}
export function range(habits: Habit[], keys: string[]) {
  const rows = keys.map((k) => progress(habits, k));
  const completed = rows.reduce((n, p) => n + p.completed, 0),
    total = rows.reduce((n, p) => n + p.total, 0);
  return { total, completed, percent: total ? Math.round((100 * completed) / total) : 0, rows };
}
export function monthGrid(key: string) {
  const first = key.slice(0, 8) + '01',
    d = date(first);
  d.setMonth(d.getMonth() + 1, 0);
  return Array.from({ length: Math.ceil((dayNumber(first) + d.getDate()) / 7) * 7 }, (_, i) =>
    shift(first, i - dayNumber(first)),
  );
}

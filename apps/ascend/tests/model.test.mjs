import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  record,
  progress,
  archive,
  restore,
  revise,
  template,
  streaks,
  active,
  latest,
  due,
  range,
  week,
  monthGrid,
  shift,
  timeText,
  fresh,
  done,
} from '../src/lib/model.ts';
const monday = '2026-12-07',
  tuesday = '2026-12-08',
  wed = '2026-12-09',
  fri = '2026-12-11',
  sat = '2026-12-12',
  next = '2026-12-14';
const walk = template(1, 'walk', monday),
  water = template(0, 'water', monday);
test('Every journal starts without sample data', () => assert.deepEqual(fresh('Mira').habits, []));
test('Calendar arithmetic crosses leap days, years and local DST', () => {
  for (const [a, b] of [
    ['2026-12-31', '2027-01-01'],
    ['2024-02-28', '2024-02-29'],
    ['2026-03-08', '2026-03-09'],
    ['2026-11-01', '2026-11-02'],
  ]) {
    assert.equal(shift(a, 1), b);
    assert.equal(shift(b, -1), a);
  }
  assert.equal(week(sat)[0], monday);
  assert.equal(monthGrid('2026-02-02').length, 35);
  assert.equal(monthGrid('2026-08-15').length, 42);
});
test('Time labels include midnight and noon', () =>
  assert.deepEqual([0, 720, 1439].map(timeText), ['12:00 AM', '12:00 PM', '11:59 PM']));
test('No earlier or future logs and no negative or fractional goals', () => {
  assert.equal(record(walk, '2026-12-06', 1, sat), walk);
  assert.equal(record(walk, next, 1, sat), walk);
  assert.equal(record(water, sat, 1.5, sat), water);
  assert.deepEqual(record(water, sat, -2, sat).logs, {});
});
test('Counts are capped, reversible and only count at the target', () => {
  const partial = record(water, sat, 5, sat),
    finished = record(partial, sat, 7, sat);
  assert.equal(finished.logs[sat], 6);
  assert.equal(partial.logs[sat], 5);
  assert.equal(done(partial, sat), false);
  assert.equal(done(finished, sat), true);
  assert.deepEqual(record(finished, sat, 0, sat).logs, {});
  assert.deepEqual(progress([walk, finished], sat), { total: 2, completed: 1, percent: 50 });
});
test('Unfinished today remains open until the next day', () => {
  const pair = record(record(walk, monday, 1, sat), tuesday, 1, sat);
  assert.deepEqual(streaks(pair, wed), { current: 2, best: 2, total: 2 });
  assert.equal(streaks(pair, sat).current, 0);
});
test('Schedules skip rest days, including weekends', () => {
  const h = revise(walk, { ...latest(walk), days: [0, 4] });
  const friday = record(h, fri, 1, fri);
  assert.equal(due(friday, sat), false);
  assert.equal(record(friday, sat, 1, sat), friday);
  assert.equal(streaks(record(friday, next, 1, next), next).current, 2);
});
test('Editing a plan retains the rules used for earlier days', () => {
  const h = revise(record(water, monday, 6, sat), { ...latest(water), from: wed, target: 10 });
  assert.equal(done(h, monday), true);
  assert.equal(done(record(h, wed, 6, sat), wed), false);
  assert.equal(range([h], [monday, tuesday, wed]).percent, 33);
});
test('Pausing and resuming keeps history without adding missed days', () => {
  const paused = archive(record(walk, monday, 1, sat), tuesday);
  assert.equal(active(paused), false);
  assert.equal(done(paused, monday), true);
  const resumed = restore(paused, sat);
  assert.equal(due(resumed, wed), false);
  assert.equal(due(resumed, sat), true);
  assert.equal(streaks(record(resumed, sat, 1, sat), sat).current, 2);
});
test('Archive on creation day is reversible', () => {
  const a = archive(water, monday);
  assert.equal(due(a, monday), false);
  assert.deepEqual(latest(restore(a, monday)), latest(water));
});
test('A checked day survives immediate archiving', () => {
  const a = archive(record(walk, sat, 1, sat), sat);
  assert.equal(active(a), false);
  assert.equal(done(a, sat), true);
  assert.equal(due(a, next), false);
});

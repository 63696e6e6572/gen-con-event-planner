// Clash and travel-time rules. Run from the project folder:
//   node --test tests/*.test.mjs
// The tests run the Scheduler found inside index.html, never a copy of it.
// PLANNER_HTML=<file> tests another copy, such as one broken on purpose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const START_MARK = 'const Scheduler = {';
const END_MARK = '// SECTION 5: RECOMMENDATIONS';

function loadScheduler() {
  const file = process.env.PLANNER_HTML
    || fileURLToPath(new URL('../index.html', import.meta.url));
  const html = readFileSync(file, 'utf8');
  const start = html.indexOf(START_MARK);
  const end = html.indexOf(END_MARK, start);
  if (start === -1 || end === -1) {
    throw new Error(`Scheduler not found in ${file}: expected "${START_MARK}" followed by "${END_MARK}"`);
  }
  return vm.runInThisContext(
    `(function () { 'use strict';\n${html.slice(start, end)}\nreturn Scheduler; })()`,
    { filename: file },
  );
}

const Scheduler = loadScheduler();

const PREFS = { sameVenueBuffer: 5, crossVenueBuffer: 15 };

// Convention times are Indianapolis summer time, UTC-4.
const at = (day, time) => Date.parse(`2026-${day}T${time}:00-04:00`);
const THU = '07-30';
const FRI = '07-31';
const SAT = '08-01';

let nextId = 0;
function ev(venue, startMs, endMs, room = 'Room 1') {
  return { id: `E${++nextId}`, venue, room, startMs, endMs };
}

// A clash must not depend on which of the two events is asked about.
function expectClash(a, b, expected, prefs = PREFS, label = '') {
  assert.equal(Scheduler.conflicts(a, b, prefs), expected, `${label} (a, b)`);
  assert.equal(Scheduler.conflicts(b, a, prefs), expected, `${label} (b, a)`);
}

// 1:00 to 2:00 PM at the ICC, and a later event starting at the given time.
const afternoon = () => ev('ICC', at(THU, '13:00'), at(THU, '14:00'));
const startingAt = (venue, time, room) => ev(venue, at(THU, time), at(THU, '16:00'), room);

// 11:00 PM Thursday to 3:00 AM Friday.
const overnight = () => ev('ICC', at(THU, '23:00'), at(FRI, '03:00'));

test('1. spec example: ends 2:00 PM, next starts 2:10 PM at another venue', () => {
  expectClash(afternoon(), startingAt('JW Marriott', '14:10'), true);
});

test('2. different venues: a 14 minute gap clashes, 15 does not', () => {
  expectClash(afternoon(), startingAt('JW Marriott', '14:14'), true, PREFS, '14 min');
  expectClash(afternoon(), startingAt('JW Marriott', '14:15'), false, PREFS, '15 min');
});

test('3. move within a venue to another room: 5 minutes is enough', () => {
  expectClash(afternoon(), startingAt('ICC', '14:10', 'Room 2'), false, PREFS, '10 min');
  expectClash(afternoon(), startingAt('ICC', '14:05', 'Room 2'), false, PREFS, '5 min');
  expectClash(afternoon(), startingAt('ICC', '14:04', 'Room 2'), true, PREFS, '4 min');
});

test('4. overlapping times clash, including one event inside another', () => {
  expectClash(afternoon(), startingAt('ICC', '13:30'), true, PREFS, 'partial overlap');
  expectClash(afternoon(), ev('ICC', at(THU, '13:15'), at(THU, '13:45')), true, PREFS, 'inside');
});

test('5. a custom 30 minute buffer is used', () => {
  const a = afternoon();
  const b = startingAt('JW Marriott', '14:20');
  expectClash(a, b, true, { ...PREFS, crossVenueBuffer: 30 }, 'buffer 30');
  expectClash(a, b, false, PREFS, 'buffer 15');
});

test('6. past midnight: a 1 to 2 AM event clashes with an 11 PM to 3 AM one', () => {
  expectClash(overnight(), ev('ICC', at(FRI, '01:00'), at(FRI, '02:00')), true);
});

test('7. past midnight: the travel buffer applies after the 3 AM end', () => {
  expectClash(overnight(), ev('JW Marriott', at(FRI, '03:14'), at(FRI, '05:00')), true, PREFS, '3:14');
  expectClash(overnight(), ev('JW Marriott', at(FRI, '03:15'), at(FRI, '05:00')), false, PREFS, '3:15');
});

test('8. past midnight: the travel buffer applies before the 11 PM start', () => {
  expectClash(overnight(), ev('JW Marriott', at(THU, '21:00'), at(THU, '22:46')), true, PREFS, '10:46');
  expectClash(overnight(), ev('JW Marriott', at(THU, '21:00'), at(THU, '22:45')), false, PREFS, '10:45');
});

test('9. the same hour on the following night does not clash', () => {
  expectClash(overnight(), ev('ICC', at(SAT, '01:00'), at(SAT, '02:00')), false);
});

test('10. blank venues are treated as different venues', () => {
  expectClash(ev('', at(THU, '13:00'), at(THU, '14:00')), startingAt('', '14:10'), true);
});

test('11. an event does not clash with itself', () => {
  const a = afternoon();
  assert.equal(Scheduler.conflicts(a, a, PREFS), false);
});

test('12. getConflicts and canAdd', () => {
  const candidate = ev('ICC', at(THU, '13:00'), at(THU, '14:00'));
  const overlapping = startingAt('ICC', '13:30');
  const clear = startingAt('ICC', '15:00');
  const tooFar = startingAt('JW Marriott', '14:10');
  const list = [overlapping, clear, tooFar];

  assert.deepEqual(Scheduler.getConflicts(candidate, list, PREFS), [overlapping, tooFar]);
  assert.equal(Scheduler.canAdd(candidate, list, PREFS), false);
  assert.deepEqual(Scheduler.getConflicts(candidate, [], PREFS), []);
  assert.equal(Scheduler.canAdd(candidate, [], PREFS), true);
});

test('13. with no saved buffer settings, 5 and 15 minutes are used', () => {
  expectClash(afternoon(), startingAt('ICC', '14:04'), true, {}, 'same, 4 min');
  expectClash(afternoon(), startingAt('ICC', '14:05'), false, {}, 'same, 5 min');
  expectClash(afternoon(), startingAt('JW Marriott', '14:14'), true, {}, 'different, 14 min');
  expectClash(afternoon(), startingAt('JW Marriott', '14:15'), false, {}, 'different, 15 min');
});

// Remove the todo mark when BUG-3 is fixed.
test('14. a buffer set to 0 allows back-to-back events', { todo: 'BUG-3: 0 is treated as 5 or 15' }, () => {
  expectClash(afternoon(), startingAt('ICC', '14:00'), false, { ...PREFS, sameVenueBuffer: 0 }, 'same venue');
  expectClash(afternoon(), startingAt('JW Marriott', '14:00'), false, { ...PREFS, crossVenueBuffer: 0 }, 'different venues');
});

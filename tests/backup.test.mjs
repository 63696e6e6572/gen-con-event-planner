// Save Backup and Restore Backup (BUG-7), run against the app's own code in index.html.
// Run from the project folder: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers.mjs';

const TZ = 'America/Indiana/Indianapolis';
const plain = value => JSON.parse(JSON.stringify(value)); // objects made inside the app, compared as data

// A fresh app with three events loaded on one convention day, and the given saved choices.
function setup({ schedule = [], favorites = [], friends = [], prefs } = {}) {
  const page = loadApp();
  const { DateTime } = page.luxon;
  const st = page.App.state;
  const at = hour => DateTime.fromISO(`2026-07-30T${hour}:00`, { zone: TZ }).toMillis();
  const events = [['A', '10'], ['B', '12'], ['C', '14']].map(([id, hour]) => ({
    id, title: `Event ${id}`, category: 'RPG', system: 'Test', venue: 'ICC', room: '', gm: '',
    cost: 0, ticketsAvailable: 3, durationMinutes: 60, startMs: at(hour), endMs: at(hour) + 3600000,
  }));
  st.events = events;
  st.eventMap = Object.fromEntries(events.map(e => [e.id, e]));
  st.conventionDays = [DateTime.fromISO('2026-07-30', { zone: TZ })];
  st.schedule = new Set(schedule);
  st.favorites = new Set(favorites);
  st.friendsSchedule = new Set(friends);
  if (prefs) st.prefs = { ...prefs };
  page.App.renderRightPanel();
  return page;
}

const BACKUP = {
  version: 1, exportedAt: '2026-12-20T12:00:00.000Z',
  schedule: ['B', 'C'], favorites: ['A'], friendsSchedule: ['C'],
  prefs: { sameVenueBuffer: 5, crossVenueBuffer: 30 },
};
const restore = (page, content) => page.App.restoreUserData({ text: typeof content === 'string' ? content : JSON.stringify(content) });
const offersRestore = page => page.panelHTML().includes('id="exp-restore"');
const offersSave = page => page.panelHTML().includes('id="exp-backup"');

function saved(page) {
  const st = page.App.state;
  return {
    memory: plain({ schedule: [...st.schedule], favorites: [...st.favorites], friendsSchedule: [...st.friendsSchedule], prefs: st.prefs }),
    stored: JSON.parse(page.storage.get('gencon_v1_user') ?? 'null'),
  };
}

test('R1. with an empty schedule, the right panel offers Restore Backup', () => {
  assert.ok(offersRestore(setup()), 'no Restore Backup button');
});

test('R2. with an empty schedule, Save Backup shows only once something can be saved', () => {
  assert.equal(offersSave(setup()), false, 'Save Backup shown with nothing to save');
  assert.ok(offersSave(setup({ favorites: ['A'] })), 'no Save Backup with a favorite');
  assert.ok(offersSave(setup({ friends: ['A'] })), "no Save Backup with a friend's event");
});

test('R3. with a scheduled event, both buttons show', () => {
  const page = setup({ schedule: ['A'] });
  assert.ok(offersSave(page), 'no Save Backup');
  assert.ok(offersRestore(page), 'no Restore Backup');
});

test('R4. a restore with an empty schedule brings back exactly the backup', () => {
  const page = setup();
  restore(page, BACKUP);
  const expected = { schedule: ['B', 'C'], favorites: ['A'], friendsSchedule: ['C'], prefs: { sameVenueBuffer: 5, crossVenueBuffer: 30 } };
  const { memory, stored } = saved(page);
  assert.deepEqual(memory, expected, 'in memory');
  assert.deepEqual(stored, { ...expected, version: 1 }, 'in browser storage');
});

test('R5. after a restore and the redraw that follows it, the success message still shows', () => {
  const page = setup();
  restore(page, BACKUP);
  page.App.renderRightPanel(); // what App.render does on the next frame
  assert.ok(page.panelHTML().includes("Restored 2 scheduled, 1 favorited, and 1 friend's events."), 'message gone after the redraw');
});

test('R6. an invalid file changes nothing, and its message still shows after a redraw', () => {
  const page = setup({ schedule: ['A'], favorites: ['B'] });
  page.App.persistUser();
  const before = saved(page);
  restore(page, '{"not":"a backup"}');
  page.App.renderRightPanel();
  assert.deepEqual(saved(page), before, 'schedule or storage changed');
  assert.ok(page.panelHTML().includes('Invalid backup file.'), 'error message gone after the redraw');
});

test('R7. the backup file keeps its format', () => {
  const page = setup({ schedule: ['A'] });
  page.App.backupUserData();
  assert.equal(page.downloads.length, 1, 'one file saved');
  assert.match(page.downloads[0].filename, /^gencon_backup_\d{4}-\d{2}-\d{2}\.json$/);
  assert.deepEqual(Object.keys(JSON.parse(page.downloads[0].content)),
    ['version', 'exportedAt', 'schedule', 'favorites', 'friendsSchedule', 'prefs']);
});

test('R8. save a backup, clear everything, restore it: all of it comes back (UAT U1 in Node)', () => {
  const prefs = { sameVenueBuffer: 10, crossVenueBuffer: 30 };
  const page = setup({ schedule: ['A', 'B'], favorites: ['C'], friends: ['A'], prefs });
  page.App.persistUser();
  const before = saved(page);
  page.App.backupUserData();

  const st = page.App.state;
  st.schedule = new Set(); st.favorites = new Set(); st.friendsSchedule = new Set();
  st.prefs = { sameVenueBuffer: 5, crossVenueBuffer: 15 };
  page.storage.clear();
  page.App.renderRightPanel();
  assert.ok(offersRestore(page), 'no Restore Backup after clearing');

  restore(page, page.downloads[0].content);
  assert.deepEqual(saved(page), before);
});

test('R9. after two redraws in a row, one click on each backup button acts once', () => {
  const page = setup({ schedule: ['A'] });
  page.App.renderRightPanel(); // a second redraw before the first one's timers have run
  page.runTimers();
  const calls = { backup: 0, picker: 0 };
  page.App.backupUserData = () => { calls.backup++; };
  page.App.triggerRestorePicker = () => { calls.picker++; };
  page.document.getElementById('exp-backup').click();
  page.document.getElementById('exp-restore').click();
  assert.deepEqual(calls, { backup: 1, picker: 1 }, 'one click ran it more than once');
});

test('R10. after a restore, one click on Save Backup blanks the message on screen', () => {
  const page = setup();
  restore(page, BACKUP);
  page.App.renderRightPanel();
  const text = "Restored 2 scheduled, 1 favorited, and 1 friend's events.";
  assert.ok(page.panelHTML().includes(text), 'message not showing before the click');
  page.App.backupUserData = () => {};
  page.document.getElementById('exp-backup').click();
  assert.ok(!page.panelHTML().includes(text), 'message still on screen after Save');
  assert.equal(page.document.getElementById('backup-restore-msg').className, 'backup-restore-msg', 'colour class left behind');
});

test('R11. two Restore Backup clicks reuse one file input with one change listener', () => {
  const page = setup();
  page.App.triggerRestorePicker();
  page.App.triggerRestorePicker();
  const inputs = page.document.body.children.filter(c => c.id === 'backup-restore-input');
  assert.equal(inputs.length, 1, 'a second file input was made');
  assert.equal((inputs[0].listeners.change || []).length, 1, 'change listener count');
});

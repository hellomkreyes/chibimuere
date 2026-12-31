// Calendar math. 13 months of 28 days, then the loose days, which have no weekday.
// Every year starts on Gregorian April 4. Year one is Sunday April 4 2027 to Monday April 3 2028.
import { MOONS } from './moons.js';
import { RUNS, SKY, SIGNS, HOLIDAYS } from './sky.js';

export const MONTHS = ['april', 'may', 'june', 'sol', 'july', 'august', 'september',
  'october', 'november', 'december', 'january', 'february', 'march'];
export const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const PHASES = ['new moon', 'first quarter', 'full moon', 'last quarter'];

const G = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const START = Date.UTC(2026, 11, 12); // December 1 of the year before year one
const DAY = 864e5;

// The calendar in blocks: the last four months before year one, then year one (Sunday April 4 2027 to April 3 2028).
// Days outside a month are "loose": Year Day ends every year, and 2028's February 29 adds Leap Day.
export const BLOCKS = [];
let n = 0;
const block = (name, len, loose = false) => { BLOCKS.push({ name, start: n, len, loose }); n += len; };
for (const m of MONTHS.slice(9)) block(m, 28);
block('year day', 1, true);
export const Y1 = n, Y1_BLOCK = BLOCKS.length;
for (const m of MONTHS) block(m, 28);
block('year + leap day', 2, true);
export const YEAR_DAYS = n;

export const offsetOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - START) / DAY);
export const offsetOfDate = d => offsetOf(d.getFullYear(), d.getMonth() + 1, d.getDate());

const moons = MOONS.map(([iso, quarter]) => {
  const at = new Date(iso);
  return { at, quarter, offset: offsetOfDate(at) }; // the day it falls on where the viewer is
});

// 0 new, .25 first quarter, .5 full, .75 last quarter; read between the real quarter times.
function phaseAt(date) {
  let i = moons.findIndex(m => m.at > date) - 1;
  const a = moons[i], b = moons[i + 1];
  return ((a.quarter + (date - a.at) / (b.at - a.at)) / 4) % 1;
}

export const days = BLOCKS.flatMap((b, month) => Array.from({ length: b.len }, (_, i) => {
  const offset = b.start + i, u = new Date(START + offset * DAY);
  return {
    offset, month, loose: b.loose,
    name: b.loose ? ['Year Day', 'Leap Day'][i] : null,
    day: b.loose ? null : i + 1,
    weekday: b.loose ? null : i % 7,
    realWeekday: u.getUTCDay(),
    greg: `${G[u.getUTCMonth()]} ${u.getUTCDate()}`,
    gregYear: u.getUTCFullYear(),
    phase: phaseAt(new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), 12)),
    moon: moons.find(m => m.offset === offset) || null,
  };
}));

// ---- branches: a planet leaves the main line when it goes retrograde, and merges back when it goes direct ----
export const runs = RUNS.map(([planet, a, b]) => { const from = new Date(a), to = new Date(b); return { planet, from, to, a: offsetOfDate(from), b: offsetOfDate(to) }; }).filter(r => r.b >= 0);
runs.forEach((r, i) => { const busy = runs.slice(0, i).filter(q => q.b + 2 >= r.a).map(q => q.lane); r.lane = 1; while (busy.includes(r.lane)) r.lane++; });
export const running = o => runs.filter(r => r.a <= o && r.b > o);

for (const d of days) d.ev = [];
const put = (o, e) => days[o]?.ev.push(e);
for (const [date, name] of HOLIDAYS) put(offsetOf(...date.split('-').map(Number)), { kind: 'holiday', name });
for (const [iso, name] of SKY) { const at = new Date(iso); put(offsetOfDate(at), { kind: 'sky', name, at }); }
for (const [iso, sign] of SIGNS) { const at = new Date(iso); put(offsetOfDate(at), { kind: 'sign', name: `${sign} season`, at }); }
const ingress = SIGNS.map(([iso, sign]) => [offsetOfDate(new Date(iso)), sign]);
export const signOf = o => ingress.findLast(([at]) => at <= o)[1];
for (const r of runs) { put(r.a, { kind: 'planet', name: `${r.planet} goes retrograde`, at: r.from, planet: r.planet }); put(r.b, { kind: 'planet', name: `${r.planet} goes direct`, at: r.to, planet: r.planet }); }
for (const m of moons) put(m.offset, { kind: 'moon', name: PHASES[m.quarter], at: m.at });

const BETWEEN = ['waxing crescent', 'waxing gibbous', 'waning gibbous', 'waning crescent'];
export const phaseName = d => d.moon ? PHASES[d.moon.quarter] : BETWEEN[Math.floor(d.phase * 4) % 4];
export const dayOf = o => { const u = new Date(START + o * DAY); return `${G[u.getUTCMonth()]} ${u.getUTCDate()}`; };
export const sayGreg = d => { const u = new Date(START + d.offset * DAY); return u.toLocaleDateString('en-CA', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); };

export const monthDays = m => days.filter(d => d.month === m);
export const timeOf = date => date.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' }).replace(/\./g, '');
export const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ');

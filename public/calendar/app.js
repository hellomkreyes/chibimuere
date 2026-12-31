import { explain, explainPlanet } from './explain.js';
import { MONTHS, WEEK, BLOCKS, Y1, Y1_BLOCK, signOf, days, monthDays, runs, running, phaseName, dayOf, sayGreg, offsetOfDate, offsetOf, timeOf, zone, YEAR_DAYS } from './calendar.js';
import { svgSurface, moon, track, lanesIn, format, paint, makePdf, DARK } from './draw.js';

const $ = id => document.getElementById(id);
const C = DARK, cap = s => s[0].toUpperCase() + s.slice(1);
const KEY = 'calendar-without-rulers-6';
const KINDS = {
  scroll: ['Wall scroll', 'One line per strip. Print, cut down the middle, stack and hang.'],
  insert: ['Planner insert', 'A5 pages with a line to write on for every quiet day.'],
  wall: ['Wall map', 'The whole year on one big page, like a map in a station.'],
  phone: ['Phone background', 'One month, or the whole year. Leaves room for the clock.'],
};
const today = offsetOfDate(new Date()), inYear = today >= 0 && today < YEAR_DAYS;
const st = { view: 'line', o: inYear ? today : Y1, kind: 'scroll', paper: 'letter', tone: 'light', pic: String(inYear && !days[today].loose ? days[today].month : Y1_BLOCK), date: '2027-06-27', page: 0, still: matchMedia('(prefers-reduced-motion: reduce)').matches };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
if (!days[st.o]) st.o = Y1;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const wide = matchMedia('(min-width:1100px)');
const sayDay = d => d.loose ? d.name : `${cap(BLOCKS[d.month].name)} ${d.day}`;
const mname = m => BLOCKS[m].name;
const ahead = d => !d.loose && d.weekday !== d.realWeekday;
const blockLabel = (b, i) => `${cap(b.name)} ${days[b.start].gregYear}`;

const moonIcon = (p, r = 9) => { const S = svgSurface(); moon(S, 0, 0, r, p, C); return `<svg class="moon" viewBox="-10 -10 20 20" aria-hidden="true">${S.out.join('')}</svg>`; };
const path = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
const tint = e => e.planet ? ` style="color:${C.planet[e.planet]}"` : '';

// ---- the month, as a line ----
function drawLine(m) {
  const list = monthDays(m);
  $('view').innerHTML = `<div class="graph${BLOCKS[m].loose ? ' off' : ''}"><svg id="tracks" aria-hidden="true"></svg><ol>${list.map(d => `<li><button type="button" data-o="${d.offset}" class="${d.weekday === 6 ? 'sat' : ''}${d.offset === today ? ' now' : ''}"><b>${d.day ?? '•'}</b><span class="when">${d.loose ? '' : `<abbr title="${WEEK[d.weekday]}">${WEEK[d.weekday].slice(0, 3)}</abbr> `}${d.greg}</span><span class="what"><span class="sr">${phaseName(d)}${d.ev.length ? '. ' : ''}</span>${d.loose ? `<span>${d.name}</span>` : ''}${d.ev.map(e => `<span${tint(e)}>${e.name}</span>`).join('')}${d.offset === today ? '<span class="here">you are here</span>' : ''}</span></button></li>`).join('')}</ol></div>`;
  layTracks();
}
// Rows decide their own height, so the line is drawn to fit them afterwards.
function layTracks() {
  const svg = $('tracks'); if (!svg) return;
  const m = days[st.o].month, box = svg.parentNode, { loose, start: s, len } = BLOCKS[m], on = loose ? [] : lanesIn(m), n = Math.max(loose ? 0 : 1, ...on.map(q => q[1]));
  const X = 13, pitch = innerWidth < 480 ? 14 : 17, w = X + n * pitch + 14; box.style.setProperty('--g', w + 'px');
  const rows = [...box.querySelectorAll('li')].map(li => [li.offsetTop, li.offsetHeight]), H = box.offsetHeight;
  const y = d => { const i = Math.min(rows.length - 1, Math.max(0, Math.floor(d - s))); return rows[i][0] + (d - s - i) * rows[i][1]; };
  const S = svgSurface(), out = [];
  for (const [r, k] of on) { const p = path(track(r, k, s, s + len, (d, l) => [X + l * pitch, y(d)])), c = C.planet[r.planet]; out.push(`<path d="${p}" stroke="${c}" stroke-width="5"/><path class="flow back" d="${p}"/>`); }
  if (!loose) out.push(`<path d="M${X} 0V${H}" stroke="${C.main}" stroke-width="4"/><path class="flow" d="M${X} 0V${H}" style="stroke:#2b3ac4"/>`);
  monthDays(m).forEach((d, i) => { const Y = rows[i][0] + rows[i][1] / 2; if (d.offset === st.o) S.circle(X, Y, 12.5, C.bg, '#ffc35c', 2.5); else S.circle(X, Y, 10, C.bg); moon(S, X, Y, 8, d.phase, C); });
  svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.style.cssText = `width:${w}px;height:${H}px`;
  svg.innerHTML = out.join('') + S.out.join('');
}
// ---- the month, as a grid ----
function drawGrid(m) {
  const list = monthDays(m); if (BLOCKS[m].loose) return drawLine(m);
  const cell = d => `<td><button type="button" data-o="${d.offset}" class="${d.weekday === 6 ? 'sat' : ''}${d.offset === today ? ' now' : ''}"><b>${d.day}</b>${moonIcon(d.phase)}<span class="when">${d.greg}</span><span class="sr">. ${phaseName(d)}. ${d.ev.map(e => e.name).join(', ')}</span><span class="marks" aria-hidden="true">${d.ev.filter(e => e.kind !== 'moon').map(e => `<span${tint(e)}>${e.name}</span>`).join('')}</span><span class="bars" aria-hidden="true">${running(d.offset).map(r => `<i style="background:${C.planet[r.planet]}"></i>`).join('')}</span></button></td>`;
  $('view').innerHTML = `<table aria-label="${cap(mname(m))}"><thead><tr>${WEEK.map(w => `<th scope="col"><abbr title="${w}">${w.slice(0, 3)}</abbr></th>`).join('')}</tr></thead><tbody>${[0, 1, 2, 3].map(w => `<tr>${list.slice(w * 7, w * 7 + 7).map(cell).join('')}</tr>`).join('')}</tbody></table>
  <ul class="list">${list.filter(d => d.ev.length).map(d => `<li><b>${d.day}</b><span>${d.greg}</span><span>${d.ev.map(e => `<span${tint(e)}>${e.name}</span>`).join('<br>')}</span></li>`).join('')}</ul>`;
}
// ---- the calendar, as one long line. It is also the month menu. ----
function drawYear() {
  const R = 52, lanes = Math.max(...runs.map(r => r.lane)), X = 12, P = Math.min(15, 75 / lanes), W = X + lanes * P + 10, H = BLOCKS.length * R;
  const row = o => { const d = Math.max(0, Math.min(YEAR_DAYS - .01, o)), i = BLOCKS.findLastIndex(b => b.start <= d); return (i + (d - BLOCKS[i].start) / BLOCKS[i].len) * R; };
  const S = svgSurface();
  const p = runs.map(r => `<path d="${path(track(r, r.lane, 0, YEAR_DAYS, (d, l) => [X + l * P, row(d)], 5))}" stroke="${C.planet[r.planet]}" stroke-width="4"/>`).join('');
  // the main line breaks wherever days are detached
  const main = [[0, Y1 - 1], [Y1, Y1 + 364]].map(([a, b]) => `M${X} ${row(a)}V${BLOCKS.findIndex(q => q.start === b) * R}`).join('');
  for (const d of days) if (d.moon?.quarter === 2) S.circle(X, row(d.offset + .5), 4.6, C.lit, C.bg, 1.5);
  for (const d of days.filter(d => d.loose)) S.circle(X, row(d.offset + .5), d.name === 'Year Day' && d.offset < Y1 ? 5 : 4.5, C.dark, C.edge, 1.5);
  const big = m => { const e = monthDays(m).flatMap(d => d.ev), pick = e.filter(x => x.kind === 'sky').concat(e.filter(x => x.kind === 'planet' && x.name.includes('retrograde')), e.filter(x => x.kind === 'sign')); return pick[0]?.name || ''; };
  $('year').innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${p}<path d="${main}" stroke="${C.main}" stroke-width="3.5"/>${S.out.join('')}</svg><div>${BLOCKS.map((b, m) => `<button type="button" data-m="${m}"><b>${b.name}</b><span>${days[b.start].greg}${m && days[b.start].gregYear === days[BLOCKS[m - 1].start].gregYear ? '' : ' ' + days[b.start].gregYear}</span><small>${b.loose ? 'detached' : big(m)}</small></button>`).join('')}</div>`;
}

// ---- one day ----
function dayCard(o) {
  const d = days[o], back = running(o), next = days.slice(o + 1).flatMap(x => x.ev.filter(e => e.kind !== 'moon').map(e => [x, e])).slice(0, 3);
  const why = x => x ? `<p>${x.kid}</p><details><summary>Full explanation</summary><p>${x.full}</p></details>` : '';
  const item = (name, side = '', style = '') => `<li><div><b${style}>${cap(name)}</b>${side ? `<span>${side}</span>` : ''}</div>${why(explain(name))}</li>`;
  const S = svgSurface(), sun = d.ev.find(e => e.name.includes('solar eclipse')), lunar = d.ev.find(e => e.name.includes('lunar eclipse'));
  const cols = ['#7d8cf0', '#b7a2f4', '#3f8f9e'], roads = ['M-20 62C110 40 130 150 380 108', 'M-20 150C120 160 220 30 380 34', 'M250 -20C250 60 150 90 90 230'];
  S.circle(180, 100, 66, C.bg); moon(S, 180, 100, 52, d.phase, C, sun || lunar ? '#ffc35c' : C.edge, sun || lunar ? 7 : 1.5);
  return `<div class="card"><div class="turn"><button type="button" data-o="${o - 1}" ${o ? '' : 'disabled'} aria-label="Previous day"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3 6 10l7 7"/></svg></button><p>${sayGreg(d)}</p><button type="button" data-o="${o + 1}" ${o < YEAR_DAYS - 1 ? '' : 'disabled'} aria-label="Next day"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 3 7 7-7 7"/></svg></button></div>
  <h2 tabindex="-1">${d.loose ? d.name.toLowerCase() : `${BLOCKS[d.month].name} ${d.day}`}.</h2>
  <p class="sun">Sun in ${signOf(o)}${ahead(d) ? `. ${WEEK[d.weekday]} on this calendar` : ''}</p>
  <svg class="roads" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${roads.map((r, i) => `<path d="${r}" transform="translate(5 6)" stroke="${['#57343f', '#1f5f5c', '#1d3040'][i]}" stroke-width="${[26, 18, 13][i]}"/><path d="${r}" stroke="${cols[i]}" stroke-width="${[26, 18, 13][i]}"/>`).join('')}${S.out.join('')}</svg>
  <ul class="now">${d.loose ? item(d.name, 'Nothing is due') : ''}${d.ev.map(e => item(e.name, e.at ? timeOf(e.at) : '', tint(e))).join('')}${d.moon ? '' : item(phaseName(d), `${Math.round((1 - Math.cos(d.phase * 2 * Math.PI)) * 50)}% lit`)}</ul>
  <h3>in retrograde</h3>${back.length ? `<ul class="rows">${back.map(r => `<li><details><summary><i style="background:${C.planet[r.planet]}"></i><b>${r.planet}</b><span>merges ${dayOf(r.b)}</span></summary><p>${explainPlanet(r.planet).kid}</p><p>${explainPlanet(r.planet).full}</p></details></li>`).join('')}</ul>` : '<p>No planets today.</p>'}
  ${next.length ? `<h3>next stops</h3><ul class="rows">${next.map(([x, e]) => `<li><button type="button" data-o="${x.offset}"><i class="stop"></i><b>${cap(e.name)}</b><span>${x.greg}</span></button></li>`).join('')}</ul>` : ''}</div>`;
}
function drawDay() {
  $('day').innerHTML = wide.matches ? dayCard(st.o) : '';
  if ($('sheet').open) $('sheet').innerHTML = dayCard(st.o) + '<button type="button" class="close">Close</button>';
  document.querySelectorAll('#view [data-o]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.o === st.o));
}

function show() {
  const m = days[st.o].month, list = monthDays(m), z = list[list.length - 1];
  for (const v of ['line', 'grid', 'year']) $('v-' + v).setAttribute('aria-pressed', st.view === v);
  $('app').dataset.view = st.view;
  $('name').textContent = mname(m) + '.'; $('span').textContent = `${list[0].greg}, ${list[0].gregYear} to ${z.greg}, ${z.gregYear}`;
  $('back').disabled = !m; $('on').disabled = m === BLOCKS.length - 1;
  const { loose } = BLOCKS[m], on = loose ? [] : lanesIn(m).map(q => q[0]);
  $('ahead').hidden = loose || list[0].offset >= Y1;
  $('key').innerHTML = on.map(r => `<li><i style="background:${C.planet[r.planet]}"></i>${r.planet}<span>${r.a >= list[0].offset ? dayOf(r.a) + ' to ' : 'until '}${dayOf(r.b)}</span></li>`).join('') || (loose ? '<li>Outside every month and every week. Nothing is due.</li>' : '<li>No branches this month. Every planet is direct.</li>');
  st.view === 'grid' ? drawGrid(m) : drawLine(m);
  document.querySelectorAll('#year button').forEach((b, i) => i === m ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  drawDay(); keep();
}
function pick(o, open) { // move to a day, and redraw the month only when it changes
  const was = days[st.o].month; st.o = o;
  if (days[o].month !== was) show(); else { drawDay(); layTracks(); keep(); }
  if (open && !wide.matches && !$('sheet').open) { $('sheet').showModal(); drawDay(); $('sheet').querySelector('.close').focus({ preventScroll: true }); $('sheet').scrollTop = 0; }
}
const month = m => { pick(inYear && days[today].month === m ? today : BLOCKS[m].start); };

let hit = null;
function find() {
  const [y, m, d] = $('date').value.split('-').map(Number); hit = y && days[offsetOf(y, m, d)];
  $('goto').hidden = !hit;
  if (!hit) { $('found').textContent = 'Pick a date from December 12, 2026 to April 3, 2028.'; return; }
  $('found').textContent = sayDay(hit) + '.';
  const s = document.createElement('small');
  s.textContent = (hit.loose ? 'A loose day. It has no weekday.' : `${WEEK[hit.weekday]}. ${sayDay(hit)} is a ${WEEK[hit.weekday]} every year on this calendar.`) + (ahead(hit) ? ` Everyone else calls it ${WEEK[hit.realWeekday]}.` : '') + ` ${cap(phaseName(hit))}. Sun in ${signOf(hit.offset)}.`;
  $('found').append(s); st.date = $('date').value; keep();
}

const steps = {
  scroll: () => `<h3>Putting it together</h3><ol><li>Print all 7 sheets, one-sided, at 100% size.</li><li>Keep them in order and cut down the dotted line.</li><li>Put the left pile on top of the right pile. That’s 14 strips, in order.</li><li>Clip the top and tear off a strip every 28 days, or hang all 14 side by side.</li></ol>`,
  insert: () => `<h3>Putting it together</h3><ol>${st.paper === 'letter' ? '<li>Print 15 sheets at 100% size. Each holds one A5 page.</li><li>Trim to the corner marks.</li>' : '<li>Print 8 sheets at 100% size. Each holds two A5 pages.</li><li>Cut down the dotted line.</li>'}<li>Punch the wide left margin to fit your binder.</li></ol>`,
  wall: () => `<h3>Printing it</h3><p>The page is ${st.paper === 'letter' ? '11 by 17 inches' : 'A3'}. A print shop can take it, and it stays sharp if they make it bigger.</p>`,
  phone: () => `<h3>Setting it</h3><p>The picture is 1290 by 2796 pixels. Save it to your photos, then choose it as your wallpaper.</p>`,
};

const current = () => format(st.kind, { paper: st.paper, tone: st.kind === 'phone' ? 'dark' : st.tone, month: +st.pic });
function proof() {
  const f = current(), phone = st.kind === 'phone';
  st.page = Math.min(st.page, f.pages - 1);
  paint($('proof'), f, st.page, phone ? 700 : f.w > f.h ? 1400 : 1100);
  $('proof').setAttribute('aria-label', `Preview of the ${KINDS[st.kind][0].toLowerCase()}, page ${st.page + 1} of ${f.pages}`);
  $('pageno').textContent = f.pages > 1 ? `Sheet ${st.page + 1} of ${f.pages}` : '';
  $('prev').disabled = !st.page; $('next').disabled = st.page >= f.pages - 1;
  $('papers').hidden = phone; $('phone-opts').hidden = !phone; $('tones').hidden = phone;
  $('save').textContent = phone ? 'Download picture' : 'Download PDF';
  $('how').innerHTML = steps[st.kind]();
  keep();
}

async function save(e) {
  e.preventDefault();
  const say = t => { $('status').textContent = t; };
  $('save').disabled = true; say('Making your file…');
  try {
    const phone = st.kind === 'phone', f = current();
    let data;
    if (phone) { const c = document.createElement('canvas'); paint(c, f, 0, 1290); data = await new Promise(r => c.toBlob(r, 'image/png')); }
    else data = await makePdf(f, `Calendar without rulers: ${KINDS[st.kind][0].toLowerCase()}`);
    const filename = `calendar-without-rulers-${st.kind}-${phone ? (BLOCKS[+st.pic] ? `${BLOCKS[+st.pic].name}-${days[BLOCKS[+st.pic].start].gregYear}` : 'year-one') + '.png' : st.paper + (st.tone === 'dark' ? '-black' : '') + '.pdf'}`;
    if (window.claude?.use) {
      const dl = await window.claude.use('downloads');
      if (!dl) { say('Downloads aren’t available in this view. Open the calendar while signed in to Claude and try again.'); return; }
      await dl.save({ filename, data });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    say('Done. Look in your downloads.');
  } catch (err) { console.warn(err); say('That file didn’t save. Try again, and accept the download if you’re asked.'); }
  finally { $('save').disabled = false; }
}

// ---- set up ----
$('kinds').insertAdjacentHTML('beforeend', Object.entries(KINDS).map(([k, [n, t]]) => `<label><input type="radio" name="kind" id="k-${k}" value="${k}"><span><b>${n}</b><span>${t}</span></span></label>`).join(''));
$('pic').innerHTML = BLOCKS.map((b, i) => b.loose ? '' : `<option value="${i}">${blockLabel(b)}</option>`).join('') + '<option value="-1">Year one, April 2027 to 2028</option>';
const src = $('src');
document.querySelector('.srcs').addEventListener('click', e => {
  const b = e.target.closest('[data-src]'); if (!b) return;
  src.firstElementChild.replaceChildren($(b.dataset.src).content.cloneNode(true));
  src.querySelectorAll('.zone').forEach(z => z.textContent = zone);
  src.showModal(); $('srcname').focus();
});
src.addEventListener('click', e => { if (e.target === src || e.target.closest('.close')) src.close(); });
{
  const d = days[today], t = days[today + 1];
  $('today').textContent = !inYear ? (today < 0 ? 'This calendar starts December 12, 2026.' : 'Year one is over. Year two starts April 4, 2028.')
    : d.loose ? `Today is ${d.name}.`
    : `Today is ${sayDay(d)}, ${WEEK[d.weekday]}${ahead(d) ? ` here and ${WEEK[d.realWeekday]} everywhere else` : ''}.${t && !t.loose ? ` Tomorrow, ${t.greg}, ${t.gregYear}, is ${sayDay(t)}.` : ''}`;
}

for (const v of ['line', 'grid', 'year']) $('v-' + v).onclick = () => { st.view = v; show(); };
$('year').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; if (st.view === 'year') st.view = 'line'; month(+b.dataset.m); show(); if (!wide.matches) $('name').focus({ preventScroll: true }); });
$('view').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) pick(+b.dataset.o, true); });
for (const id of ['day', 'sheet']) $(id).addEventListener('click', e => {
  if (e.target === $('sheet') || e.target.closest('.close')) return $('sheet').close();
  const b = e.target.closest('[data-o]'); if (!b) return; const label = b.getAttribute('aria-label'); pick(+b.dataset.o); if (!label) $(id).scrollTop = 0; $(id).querySelector(label ? `[aria-label="${label}"]` : 'h2')?.focus({ preventScroll: true });
});
$('sheet').addEventListener('close', () => document.querySelector(`#view [data-o="${st.o}"]`)?.focus({ preventScroll: true }));
$('back').onclick = () => month(days[st.o].month - 1); $('on').onclick = () => month(days[st.o].month + 1);
$('goto').onclick = () => { if (st.view === 'year') st.view = 'line'; st.o = hit.offset; show(); const b = document.querySelector(`#view [data-o="${st.o}"]`); b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); };
wide.addEventListener('change', () => { if ($('sheet').open) $('sheet').close(); drawDay(); });
$('date').value = st.date; $('date').addEventListener('input', find);
for (const [name, v] of [['kind', st.kind], ['paper', st.paper], ['tone', st.tone]]) { const r = document.querySelector(`[name=${name}][value="${v}"]`); if (r) r.checked = true; }
$('pic').value = st.pic;
$('opts').addEventListener('change', e => { const n = e.target.name || e.target.id; if (n in st) { st[n] = e.target.value; if (n === 'kind') st.page = 0; $('status').textContent = ''; proof(); } });
$('opts').addEventListener('submit', save);
$('prev').onclick = () => { st.page--; proof(); }; $('next').onclick = () => { st.page++; proof(); };
const motion = () => { document.body.classList.toggle('still', st.still); $('motion').textContent = st.still ? 'Play motion' : 'Pause motion'; };
$('motion').onclick = () => { st.still = !st.still; motion(); keep(); };

// Ribbon roads and stars behind the title.
{
  let k = 41; const r = () => (k = k * 16807 % 2147483647) / 2147483647;
  const roads = [['M-60 470C260 470 500 120 760 120S1180 330 1520 250', 74, '#7d8cf0', '#57343f'], ['M620 -60C760 160 1010 250 1040 620', 58, '#8f9bf5', '#1f5f5c'], ['M-60 60C300 40 900 420 1520 430', 40, '#b7a2f4', '#1f5f5c']];
  $('sky').innerHTML = `<svg viewBox="0 0 1440 560" preserveAspectRatio="xMaxYMid slice"><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .03 0 0 0 0 .04 0 0 0 0 .14 0 0 0 1.5 -.62"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter>${Array.from({ length: 320 }, () => `<circle cx="${(r() * 1440).toFixed(0)}" cy="${(r() * 560).toFixed(0)}" r="${(.4 + r() * r() * 1.7).toFixed(1)}" fill="#dfe4ff"/>`).join('')}<g filter="url(#grain)">${roads.map(([d, w, c, e]) => `<path d="${d}" transform="translate(9 12)" stroke="${e}" stroke-width="${w}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`).join('')}</g></svg>`;
}
find(); motion(); drawYear(); show();
// Text is measured before it is drawn, so the lettering has to be in first.
Promise.all(['Space Grotesk', 'Space Grotesk Bold'].map(f => document.fonts.load(`20px "${f}"`))).catch(() => {}).then(() => { layTracks(); proof(); new ResizeObserver(layTracks).observe($('view')); });

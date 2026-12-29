'use strict';
const $app = document.getElementById('app'), $ = id => document.getElementById(id);
const KEY = 'ripped';

/* ---------- saved data ---------- */
// weights: {exerciseId: lb}, log: finished workouts, pref: {first choice: what it was swapped to},
// you: height, weight and level, used only to suggest first weights. All of it stays on the phone.
let store = { weights: {}, log: [], pref: {}, you: null };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ---------- plan helpers ---------- */
let ui = { view: 'main', day: null, open: null };
const nextDay = () => ORDER[(ORDER.indexOf(store.log.findLast(l => ORDER.includes(l.day))?.day) + 1) % ORDER.length];   // focus workouts don't move the rotation on
const day = () => ui.day || nextDay(), full = () => ORDER.includes(day());
const other = () => ORDER[(ORDER.indexOf(day()) + 1) % ORDER.length];
const pick = slot => slot.includes(store.pref[slot[0]]) ? store.pref[slot[0]] : slot[0];
const weight = id => store.weights[id] ?? firstWeight(EX[id], store.you);
const fresh = () => { const l = store.log.at(-1); return l?.done && Date.now() - l.at < 4 * 3600e3 ? l : null; };   // just finished

const mins = () => Math.round(DAYS[day()].plan.reduce((t, s) => { const e = EX[pick(s)]; return t + e.sets * (45 * (e.side ? 1.6 : 1) + (e.rest || REST)); }, 0) / 300) * 5;

/* ---------- the workout: one list, exercises open in place ---------- */
const img = (id, f, alt = '') => `<img src="img/${id}-${f}.webp" alt="${alt}">`;
const figs = (id, name, caps) => `<div class="figs ${frames(id)[1] ? EX[id]?.stack ? 'stack' : '' : 'one'}">${frames(id).map((f, k) => `<figure>${img(id, f, `${name}, position ${k + 1}`)}${caps ? `<figcaption>${caps[k]}</figcaption>` : ''}</figure>`).join('')}</div>`;
const row = (key, pic, name, sub, end, body) => { const open = ui.open === key; return `<li id="s-${key}" class="${open ? 'open' : ''}"><button class="row" data-do="open" data-key="${key}" aria-expanded="${open}">
  <span class="thumb">${pic}</span><span class="what"><b>${name}</b><small>${sub}</small></span><span class="end">${end}</span></button>${open ? `<div class="body">${body()}</div>` : ''}</li>`; };

function main() {
  const d = DAYS[day()], l = fresh(), installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const again = l && (l.day === day() || ORDER.includes(l.day) && full());      // already finished: no second button
  return `<nav class="tabs" aria-label="Workouts">${[null, ...FOCUS].map(k => `<button data-do="tab" data-day="${k || ''}" aria-pressed="${k ? k === day() : full()}">${k ? DAYS[k].tab : 'Full body'}</button>`).join('')}</nav>
    ${l ? `<p class="logged">${DAYS[l.day].name} is logged. <button class="link" data-do="undo">Undo</button></p>` : ''}
    <header><h1>${d.name}</h1><p>${full() ? 'End each set with' : `About ${mins()} min. Keep`} 2 or 3 reps to spare.</p></header>
    <ol class="list">${full() ? row('run', img('run', 'a'), 'Run', 'Easy pace', `${RUN_MILES} miles`, runBody) : ''}${d.plan.map(exRow).join('')}</ol>
    <h2>Stretch</h2>
    <ol class="list">${d.stretch.map(stretchRow).join('')}</ol>
    <p class="last">${full() ? `Finish with ${BREATHS} slow breaths: in through your nose for ${IN} seconds, out through your mouth for ${OUT}.` : 'Do this on its own, or right after a full body workout. Then take a day off lifting.'}</p>
    ${again ? '' : '<button class="main" data-do="done">Finish workout</button>'}
    <footer><p>${full() ? `<button class="link" data-do="other">See ${DAYS[other()].name}</button>` : ''}<button class="link" data-do="you">Starting weights for my size</button></p>
      ${installed ? '' : '<p>Add Ripped to your home screen to use it without signal.</p>'}
      <p>Stop if a movement causes sharp shoulder pain. If weakness or breathlessness is new or getting worse, see a doctor before you train.</p>
      <p>Drawings by <a href="https://github.com/everkinetic/data">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, adapted.</p></footer>`;
}

function exRow(slot) {
  const id = pick(slot), e = EX[id], side = e.side ? ' each side' : '';
  return row(slot[0], img(id, frames(id).at(-1)), e.name, `${e.sets} sets of ${e.hold ? `${e.hold} sec` : e.reps}${side}`, e.start ? `<b>${weight(id)} lb</b>${e.each ? '<small>each hand</small>' : ''}` : '', () => exBody(slot, id, e));
}
function exBody(slot, id, e) {
  const stat = (v, label) => `<div><dt>${label}</dt><dd>${v}</dd></div>`, alt = slot[(slot.indexOf(id) + 1) % slot.length];
  return `${figs(id, e.name, e.hold ? null : e.caps || ['Start', 'Finish'])}
    <dl class="stats">${stat(e.sets, 'sets')}${stat(e.hold || e.reps, `${e.hold ? 'seconds' : 'reps'}${e.side ? ' a side' : ''}`)}${e.start ? stat(`<input data-w="${id}" type="number" inputmode="decimal" min="0" step="any" value="${weight(id)}" aria-label="Weight in pounds, tap to change">`, e.each ? 'lb each hand' : 'lb') : ''}${stat(e.rest || REST, 'sec rest')}</dl>
    <p>${e.cue}</p>
    <p class="up">${up(id)}</p>
    ${alt === id ? '' : `<button class="link" data-do="swap" data-slot="${slot[0]}" data-id="${alt}">Swap for ${EX[alt].name.toLowerCase().replace('t-bar', 'T-bar')}</button>`}`;
}
const up = id => { const e = EX[id]; return e.start ? `All sets easy? Go up to ${weight(id) + (e.step || 5)} lb next time.` : `All sets easy? Add ${e.hold ? '5 seconds' : '2 reps'} next time.`; };
const runBody = () => `${figs('run', 'Running on a treadmill')}<p>In for 3 steps, out for 3 steps. Breathe low, into your belly.</p>`;
function stretchRow(id) {
  const s = STRETCH[id];
  return row(id, img(id, 'a'), s.name, s.part, `${s.hold} sec${s.side ? '<small>each side</small>' : ''}`, () => `${figs(id, s.name, frames(id)[1] ? ['Breathe out', 'Breathe in'] : null)}<p>${s.cue}</p>`);
}

/* ---------- starting weights ---------- */
function you() {
  const y = store.you || {}, ft = y.inches ? Math.floor(y.inches / 12) : '', inch = y.inches ? y.inches % 12 : '';
  const num = (id, label, v, unit) => `<label><input id="${id}" type="number" inputmode="numeric" min="0" value="${v}" placeholder="0" aria-label="${label}">${unit}</label>`;
  return `<form class="you"><header><h1>Starting weights</h1><p>Used for suggestions. Stays on your phone.</p></header>
    <fieldset><legend>Height</legend>${num('ft', 'Feet', ft, 'ft')}${num('inch', 'Inches', inch, 'in')}</fieldset>
    <fieldset><legend>Weight</legend>${num('lb', 'Pounds', y.lb || '', 'lb')}</fieldset>
    <fieldset class="wide"><legend>Right now I am</legend>${Object.entries(LEVELS).map(([k, l]) => `<label><input type="radio" name="level" value="${k}" ${k === (y.level || 'out') ? 'checked' : ''}><span>${l[0]}</span></label>`).join('')}</fieldset>
    <div id="guess" aria-live="polite"></div>
    ${Object.values(store.weights).some(Boolean) ? '<label class="wipe"><input type="checkbox" id="wipe"> Replace the weights I’ve already saved</label>' : ''}
    <button class="main" type="submit">Save</button><button class="link" type="button" data-do="leave">Cancel</button></form>`;
}
function readYou() {
  const v = id => parseFloat($(id).value) || 0, inches = v('ft') * 12 + v('inch'), lb = v('lb');
  return inches >= 48 && inches <= 90 && lb >= 80 && lb <= 700 ? { inches, lb, level: document.querySelector('[name=level]:checked').value } : null;
}
function guess() {
  const y = readYou();
  $('guess').innerHTML = y ? `<dl>${['chest-press', 'lat-pulldown', 'leg-press', 'shoulder-press'].map(id => `<div><dt>${EX[id].name}</dt><dd>${firstWeight(EX[id], y)} lb</dd></div>`).join('')}</dl><p>Kept light on purpose. If your first set feels hard, go lighter.</p>`
    : '<p>Fill in your height and weight to see your numbers.</p>';
}

/* ---------- drawing the screen ---------- */
function render() { $app.innerHTML = ({ main, you })[ui.view](); if (ui.view === 'you') guess(); }
function show(view) { ui.view = view; render(); scrollTo(0, 0); }

// Open a row where it stands. The list stays put under the finger, then glides so the open card is in view.
function openRow(key) {
  const before = $('s-' + key).getBoundingClientRect().top; ui.open = ui.open === key ? null : key; render();
  const li = $('s-' + key); scrollBy(0, li.getBoundingClientRect().top - before);
  if (!ui.open) return;
  li.classList.add('fresh'); const r = li.getBoundingClientRect();
  if (r.top < 8 || r.bottom > innerHeight - 8) scrollTo({ top: scrollY + r.top - Math.max(8, Math.min(60, innerHeight - r.height - 8)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/* ---------- taps ---------- */
const acts = {
  open: d => openRow(d.key),
  swap: d => { store.pref[d.slot] = d.id; save(); render(); },
  done: () => { store.log.push({ day: day(), at: Date.now(), done: true }); save(); Object.assign(ui, { day: null, open: null }); show('main'); },
  undo: () => { store.log.pop(); save(); Object.assign(ui, { day: null, open: null }); show('main'); },
  other: () => { Object.assign(ui, { day: other(), open: null }); show('main'); },
  tab: d => { Object.assign(ui, { day: d.day || null, open: null }); show('main'); },
  you: () => { history.pushState({ you: 1 }, ''); show('you'); },
  leave: () => history.back(),
};
addEventListener('popstate', () => { if (ui.view === 'you') show('main'); });      // Save, Cancel or the phone's back button
$app.addEventListener('submit', e => {
  e.preventDefault(); const y = readYou();
  if (!y) { $('guess').innerHTML = '<p class="bad">Check your height (4 ft or more) and weight (80 lb or more).</p>'; return; }
  if ($('wipe')?.checked) store.weights = {};
  store.you = y; save(); acts.leave();
});
$app.addEventListener('input', () => { if (ui.view === 'you') guess(); });
$app.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) acts[b.dataset.do](b.dataset); });
$app.addEventListener('change', e => {
  const id = e.target.dataset.w; if (!id) return;
  const v = parseFloat(e.target.value); store.weights[id] = v >= 0 ? v : undefined; save(); e.target.value = weight(id);
  document.querySelector('.up').textContent = up(id); document.querySelector('.open .end b').textContent = `${weight(id)} lb`;
});
$app.addEventListener('focusin', e => { if (e.target.dataset.w) e.target.select(); });
$app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.w) e.target.blur(); });

/* ---------- start up ---------- */
if (store.now) {      // left open in an older version that ticked off sets
  const n = store.now, sets = Object.entries(n.done || {}).reduce((t, [i, c]) => t + (+i ? +c : 0), 0);
  if (sets || n.run) store.log.push({ day: n.day, at: n.touched, sets, run: n.run || 0 });
}
for (const k of ['now', 'prev', 'tip', 'asked']) delete store[k];
save(); history.replaceState(null, ''); render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && navigator.serviceWorker.controller)   // new version: show it right away
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (ui.view === 'main' && !ui.open) location.reload(); }, { once: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

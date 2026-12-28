'use strict';
const $app = document.getElementById('app'), $say = document.getElementById('say');
const KEY = 'ripped';
const STALE = 5 * 3600e3;   // an unfinished workout older than this is filed away

/* ---------- saved data ---------- */
// weights: {exerciseId: lb}, log: finished workouts, now: the workout in progress
let store = { weights: {}, log: [], now: null, tip: true };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ---------- plan helpers ---------- */
// A workout is a list of steps: 0 = run, 1..n = exercises, last = breathing.
const last = day => DAYS[day].plan.length + 1;
const exId = (day, i, now) => DAYS[day].plan[i - 1][now && now.swap[i] ? 1 : 0];
const setsOf = (day, i, now) => i === 0 || i === last(day) ? 1 : EX[exId(day, i, now)].sets;
const isDone = (n, i) => (n.done[i] || 0) >= setsOf(n.day, i, n);
const target = e => e.hold ? `${e.hold} sec` : `${e.reps}`;
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const nextDay = () => store.log.length ? ORDER[(ORDER.indexOf(store.log.at(-1).day) + 1) % ORDER.length] : ORDER[0];

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
const MENU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const RUNNER = `<svg viewBox="0 0 220 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="112" cy="29" r="15" fill="currentColor" stroke="none"/>
  <g stroke-width="15"><path d="M104 58L92 104" stroke-width="22"/><path d="M106 60l18 24 24-8"/><path d="M99 60L74 72 62 96"/><path d="M95 106l30 16-7 38 14 1"/><path d="M90 108l-12 32-32 2-3-10"/></g>
  <g stroke-width="7"><path d="M28 178h152" stroke-width="13"/><path d="M176 176l14-96M190 80l-26 3"/></g></svg>`;
const LUNGS = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="var(--c)" opacity=".35"/><circle cx="50" cy="50" r="24" fill="var(--c)"/></svg>`;

/* ---------- screens ---------- */
let view = { name: 'home' };
function go(v, push) {
  view = v;
  if (push) history.pushState(v, ''); else history.replaceState(v, '');
  render(); scrollTo(0, 0);
}
addEventListener('popstate', e => { view = e.state || { name: 'home' }; if (view.name === 'step' && !store.now) view = { name: 'home' }; render(); });

function render() {
  const day = view.day || (store.now && store.now.day) || nextDay();
  $app.innerHTML = ({ home, list, step, end })[view.name](day);
  if (view.name === 'step') warm(day);
  awake(view.name === 'step');
  tick();
}

function when(day) {
  const l = store.log.findLast(x => x.day === day);
  if (!l) return 'Not done yet';
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(l.at).setHours(0, 0, 0, 0)) / 864e5);
  return days < 1 ? 'Done today' : days === 1 ? 'Done yesterday' : `Done ${days} days ago`;
}

function home() {
  const n = store.now, day = n ? n.day : nextDay(), d = DAYS[day];
  const week = store.log.filter(l => Date.now() - l.at < 7 * 864e5).length;
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<div class="home">
    <section class="next ${day}">
      <header><span>Ripped</span><span>${week ? `${week} in the last 7 days` : ''}</span></header>
      <h1>${d.name}</h1>
      <p>${RUN_MILES} mile run, then ${d.plan.length} exercises</p>
      <div class="hero" style="background-image:url(img/hero-${day}.webp)"></div>
      <button class="big" data-do="start" data-day="${day}">${n ? 'Keep going' : 'Start'}</button>
      <button class="text" data-do="list" data-day="${day}">See the exercises</button>
    </section>
    ${ORDER.filter(x => x !== day).map(x => `<button class="other ${x}" data-do="list" data-day="${x}">
      <img src="img/hero-${x}.webp" alt=""><span><b>${DAYS[x].name}</b>${when(x)}</span></button>`).join('')}
    <div class="foot">
      ${store.tip && !installed ? `<p class="tip">Add this page to your home screen. It then opens full screen, works without signal, and keeps your weights safe. <button class="text" data-do="tip">Got it</button></p>` : ''}
      <p>Stop if a movement causes sharp shoulder pain. If the weakness or breathlessness is new or getting worse, see a doctor before you train.</p>
      <p>Drawings by <a href="https://github.com/everkinetic/data">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, adapted.</p>
    </div></div>`;
}

function list(day) {
  const d = DAYS[day], n = store.now && store.now.day === day ? store.now : null, busy = store.now && !n;
  const row = (i, pics, name, sub, num, unit) => `<li><button class="row ${n && isDone(n, i) ? 'did' : ''}" ${busy ? 'disabled' : ''} data-do="jump" data-day="${day}" data-i="${i}">
    ${pics}<span><b>${name}</b><small>${n && isDone(n, i) ? 'Done' : sub}</small></span><span class="n">${num}<small>${unit}</small></span></button></li>`;
  return `<div class="list ${day}">
    <header><button class="icon" data-do="back" aria-label="Back">${BACK}</button><h1>${d.name}</h1></header>
    <ol>${row(0, `<span class="pics one">${RUNNER}</span>`, 'Run', 'Treadmill or track', RUN_MILES, 'miles')}
    ${d.plan.map((_, k) => {
      const i = k + 1, id = exId(day, i, n), e = EX[id], w = store.weights[id];
      return row(i, `<span class="pics">${['a', ...(e.hold ? [] : ['b'])].map(f => `<img src="img/${id}-${f}.webp" alt="">`).join('')}</span>`,
        e.name, w ? `${w} lb` : e.kit, `${e.sets} × ${e.hold || e.reps}`, (e.hold ? 'sec' : 'reps') + (e.side ? ' a side' : ''));
    }).join('')}
    ${row(last(day), `<span class="pics one">${LUNGS}</span>`, 'Breathe', 'Slow belly breaths', Math.round(BREATHS * (IN + OUT) / 60), 'min')}</ol>
    <div class="dock"><button class="big" data-do="start" data-day="${day}">${n ? 'Keep going' : busy ? 'End current and start this' : 'Start'}</button></div></div>`;
}

function bar(n) {
  return `<div class="bar"><button class="icon" data-do="home" aria-label="Leave workout, progress is kept">${X}</button>
    <div class="prog" role="img" aria-label="Step ${n.i + 1} of ${last(n.day) + 1}">${Array.from({ length: last(n.day) + 1 }, (_, i) =>
      `<i class="${isDone(n, i) ? 'did' : ''} ${i === n.i ? 'now' : ''}"></i>`).join('')}</div>
    <button class="icon" data-do="list" data-day="${n.day}" aria-label="All exercises">${MENU}</button></div>`;
}

function step() {
  const n = store.now;
  if (n.i === 0) return runStep(n);
  if (n.i === last(n.day)) return breathStep(n);
  const id = exId(n.day, n.i, n), e = EX[id], did = n.done[n.i] || 0, w = store.weights[id];
  const alt = EX[DAYS[n.day].plan[n.i - 1][n.swap[n.i] ? 0 : 1]];
  const fig = (f, cap) => `<figure><img src="img/${id}-${f}.webp" alt="${e.name}, ${f === 'a' ? 'start' : 'finish'} position"><figcaption>${cap}</figcaption></figure>`;
  return `<div class="step ${n.day}">${bar(n)}
    <div class="pair ${e.hold ? 'one' : e.stack ? 'stack' : ''}">${e.hold ? fig('a', 'Hold and keep breathing') : fig('a', 'Breathe in') + fig('b', 'Breathe out')}</div>
    <h1>${e.name}</h1><p class="kit">${e.kit}</p>
    <div class="goal"><div class="reps"><strong id="count">${e.hold || e.reps}</strong><span id="unit">${e.hold ? 'sec' : 'reps'}${e.side ? '<br>each side' : ''}</span></div>
      <div class="dots">${Array.from({ length: e.sets }, (_, k) => `<button class="${k < did ? 'did' : k === did ? 'now' : ''}" data-do="set" data-k="${k + 1}" aria-label="Set ${k + 1}${k < did ? ', done' : ''}">${k + 1}</button>`).join('')}</div></div>
    ${e.start ? `<div class="load"><button data-do="less" aria-label="Less weight">−</button>
      <label><input id="w-${id}" data-w="${id}" type="number" inputmode="decimal" min="0" step="any" value="${w ?? ''}" placeholder="${e.start}" aria-label="Weight in pounds"> <span>lb${e.each ? ' each' : ''}${w ? '' : ' to start'}</span></label>
      <button data-do="more" aria-label="More weight">+</button></div>` : ''}
    <p class="cue">${e.cue}</p>
    <button class="text swap" data-do="swap">${n.swap[n.i] ? 'Back to' : e.kit === 'Mat' ? 'Or do' : 'Taken? Do'} ${alt.name.toLowerCase().replace('t-bar', 'T-bar')}</button>
    <div class="act" id="act"></div></div>`;
}

// The big button at the bottom: does the set, or counts the rest.
function action() {
  const n = store.now, el = document.getElementById('act');
  if (!el || !n) return;
  const e = EX[exId(n.day, n.i, n)], did = n.done[n.i] || 0, now = Date.now();
  if (n.hold) return el.innerHTML = `<button class="big rest" data-do="unhold"><i id="fill"></i><span id="clock"></span></button>`;
  if (n.rest && n.rest > now) return el.innerHTML = `<button class="big rest" data-do="unrest" aria-label="Skip rest"><i id="fill"></i><span>Rest <span id="clock"></span><small>Tap to skip</small></span></button>`;
  const label = did >= e.sets ? 'Next' : e.hold ? `Start ${e.hold} seconds` : `Set ${did + 1} done`;
  el.innerHTML = `<button class="big ${n.rested ? 'go' : ''}" data-do="${did >= e.sets ? 'next' : e.hold ? 'hold' : 'did'}">${label}</button>`;
}

// Fetch the whole day's pictures up front so none of them pop in late.
const warmed = {};
function warm(day) {
  if (warmed[day]) return;
  warmed[day] = DAYS[day].plan.flat().flatMap(id => (EX[id].hold ? ['a'] : ['a', 'b']).map(f => Object.assign(new Image(), { src: `img/${id}-${f}.webp` })));
}

function runStep(n) {
  const prev = store.log.findLast(l => l.run);
  const live = n.run0 && !n.run;
  return `<div class="step mid ${n.day}">${bar(n)}
    <div class="pair one"><figure>${RUNNER}</figure></div>
    <h1>Run ${RUN_MILES} miles</h1>
    <p class="clock" id="run">${mmss(n.run || 0)}</p>
    <p class="kit">${prev ? `Last time ${mmss(prev.run)}` : 'An easy pace, where you could still talk'}</p>
    <p class="cue">In for 3 steps, out for 3 steps. Breathe low, into your belly.</p>
    <button class="text" data-do="ran">${live ? 'Finish without saving a time' : 'Already ran'}</button>
    <button class="big" data-do="${n.run ? 'next' : live ? 'runend' : 'runstart'}">${n.run ? 'Next' : live ? 'Finished' : 'Start run'}</button></div>`;
}

function breathStep(n) {
  return `<div class="step mid ${n.day}">${bar(n)}
    <h1>Breathe</h1><p class="kit">In through your nose for ${IN}, out through your mouth for ${OUT}</p>
    <div class="breath ${n.breath ? 'live' : ''}"><div><b id="word">Ready</b></div></div>
    <p class="cue" id="left">One hand on your belly. Let it rise first, and keep your shoulders loose.</p>
    <button class="text" data-do="finish">${n.breath ? 'Finish now' : 'Skip and finish'}</button>
    ${n.breath ? '' : `<button class="big" data-do="breathe">Start ${Math.round(BREATHS * (IN + OUT) / 60)} minutes</button>`}</div>`;
}

function end() {
  const l = store.log.at(-1);
  if (!l) return home();
  return `<div class="end ${l.day}"><h1>Workout done</h1>
    <dl>${l.run ? `<div><dt>${RUN_MILES} mile run</dt><dd>${mmss(l.run)}</dd></div>` : ''}
    <div><dt>Sets</dt><dd>${l.sets} of ${l.of}</dd></div>
    <div><dt>Next time</dt><dd>${DAYS[nextDay()].name}</dd></div></dl>
    <p>If every rep of an exercise felt easy, add one step of weight next time. If your shoulders are sore, leave it as it is.</p>
    <button class="big" data-do="home">Done</button></div>`;
}

/* ---------- workout ---------- */
const begin = (day, i = 0) => { store.now = { day, i, done: {}, swap: {}, at: Date.now(), touched: Date.now() }; save(); };
const touch = () => { store.now.touched = Date.now(); save(); };

function file() {      // move the workout in progress into the log
  const n = store.now; let sets = 0, of = 0;
  for (let i = 1; i < last(n.day); i++) { const s = setsOf(n.day, i, n); of += s; sets += Math.min(s, n.done[i] || 0); }
  if (sets || n.run) store.log.push({ day: n.day, at: n.touched, sets, of, run: n.run || 0 });
  store.now = null; save();
  return sets || n.run;
}

function show(i) {
  const n = store.now;
  Object.assign(n, { i, hold: null, breath: null, rested: false }); touch(); go({ name: 'step' });
}

function advance() {   // next unfinished step, coming back for anything skipped
  const n = store.now, end = last(n.day);
  for (let k = n.i + 1; k < end; k++) if (!isDone(n, k)) return show(k);
  for (let k = 1; k < end; k++) if (!isDone(n, k)) return show(k);
  show(end);
}

function setDone(count) {
  const n = store.now, e = EX[exId(n.day, n.i, n)], up = count > (n.done[n.i] || 0);
  n.done[n.i] = count; n.hold = null; n.rested = false;
  n.rest = up ? Date.now() + (e.rest || REST) * 1000 : 0; n.restLen = e.rest || REST;
  touch();
  if (up && count >= e.sets) {
    advance();
    if (n.i === last(n.day)) n.rest = 0;
    $say.textContent = 'Next exercise';
  } else render();
}

function weigh(dir) {
  const n = store.now, id = exId(n.day, n.i, n), e = EX[id], w = store.weights[id];
  store.weights[id] = w == null ? e.start : Math.max(0, w + dir * (e.step || 5)) || undefined;
  touch(); render();
}

const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ---------- clock: everything counts from timestamps, so a locked phone keeps time ---------- */
const HOLD_SWITCH = 5;
function tick() {
  const n = store.now, now = Date.now();
  if (!n || view.name !== 'step') return;
  const $ = id => document.getElementById(id), put = (id, t) => { const el = $(id); if (el && el.textContent !== t) el.textContent = t; };
  if (n.i === 0) { if (n.run0 && !n.run) put('run', mmss((now - n.run0) / 1000)); return; }
  if (n.i === last(n.day)) {
    if (!n.breath) return;
    const s = (now - n.breath) / 1000, k = Math.floor(s / (IN + OUT)), p = s % (IN + OUT);
    if (k >= BREATHS) { buzz(300); return finish(); }
    put('word', p < IN ? 'In' : 'Out'); put('left', `${BREATHS - k} breath${BREATHS - k === 1 ? '' : 's'} left`);
    return;
  }
  if (n.rest && n.rest <= now) { n.rest = 0; n.rested = true; save(); buzz([200, 100, 200]); $say.textContent = 'Rest over'; action(); }
  if (!$('act').firstChild) action();
  if (n.hold) {
    const e = EX[exId(n.day, n.i, n)], s = (now - n.hold) / 1000, total = e.side ? e.hold * 2 + HOLD_SWITCH : e.hold;
    if (s >= total) { buzz(300); return setDone((n.done[n.i] || 0) + 1); }
    const phase = s < e.hold ? 0 : s < e.hold + HOLD_SWITCH ? 1 : 2;
    if (n.phase !== phase) { if (phase) buzz(200); n.phase = phase; }
    const left = phase === 0 ? e.hold - s : phase === 1 ? e.hold + HOLD_SWITCH - s : total - s;
    put('count', String(Math.ceil(left)));
    put('clock', phase === 1 ? 'Switch sides' : phase === 2 ? 'Hold, other side' : 'Hold');
    $('fill').style.transform = `scaleX(${s / total})`;
  } else if (n.rest) {
    const left = (n.rest - now) / 1000;
    put('clock', mmss(Math.ceil(left)));
    $('fill').style.transform = `scaleX(${Math.min(1, left / n.restLen)})`;
  }
}
setInterval(tick, 200);

function finish() { go(file() ? { name: 'end' } : { name: 'home' }); }

/* ---------- taps ---------- */
const acts = {
  start: d => { if (!store.now || store.now.day !== d.day) { if (store.now) file(); begin(d.day); } go({ name: 'step' }, view.name === 'home'); },
  list: d => go({ name: 'list', day: d.day }, true),
  jump: d => { if (!store.now) begin(d.day); show(+d.i); },
  back: () => history.length > 1 ? history.back() : go({ name: 'home' }),
  home: () => go({ name: 'home' }),
  tip: () => { store.tip = false; save(); render(); },
  runstart: () => { store.now.run0 = Date.now(); touch(); render(); },
  runend: () => { const n = store.now; n.run = Math.round((Date.now() - n.run0) / 1000); n.done[0] = 1; touch(); advance(); },
  ran: () => { store.now.run0 = 0; store.now.done[0] = 1; touch(); advance(); },
  next: advance,
  did: () => setDone((store.now.done[store.now.i] || 0) + 1),
  set: d => { const did = store.now.done[store.now.i] || 0; setDone(+d.k <= did ? d.k - 1 : +d.k); },
  hold: () => { Object.assign(store.now, { hold: Date.now(), phase: 0, rested: false }); touch(); render(); },
  unhold: () => { store.now.hold = null; touch(); render(); },
  unrest: () => { store.now.rest = 0; save(); action(); },
  less: () => weigh(-1), more: () => weigh(1),
  swap: () => { const n = store.now; n.swap[n.i] = !n.swap[n.i]; n.hold = null; touch(); render(); },
  breathe: () => { store.now.breath = Date.now(); touch(); render(); },
  finish,
};
$app.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) acts[b.dataset.do](b.dataset); });
$app.addEventListener('change', e => {
  const id = e.target.dataset.w; if (!id) return;
  const v = parseFloat(e.target.value);
  store.weights[id] = v > 0 ? v : undefined; save();
});
$app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.w) e.target.blur(); });

// Swipe sideways to look at the next or previous step.
let sx, sy;
$app.addEventListener('touchstart', e => { const t = e.touches[0]; sx = e.touches.length > 1 || t.clientX < 28 || t.clientX > innerWidth - 28 ? null : t.clientX; sy = t.clientY; }, { passive: true });
$app.addEventListener('touchend', e => {
  if (view.name !== 'step' || sx == null) return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, n = store.now;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 50 || n.hold || n.breath) return;
  const i = n.i + (dx < 0 ? 1 : -1);
  if (i >= 0 && i <= last(n.day)) show(i);
});

/* ---------- keep the screen on during a workout ---------- */
let lock = null, want = false;
async function awake(on) {
  want = on;
  try {
    if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!want && lock) lock.release(); }
    else if (!on && lock) await lock.release();
  } catch { lock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { awake(want); tick(); } });

/* ---------- start up ---------- */
if (store.now && Date.now() - store.now.touched > STALE) file();
history.replaceState({ name: 'home' }, '');
if (store.now) go({ name: 'step' }, true); else render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

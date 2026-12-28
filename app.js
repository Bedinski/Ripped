'use strict';
const $app = document.getElementById('app'), $say = document.getElementById('say');
const KEY = 'ripped';
const STALE = 5 * 3600e3;   // an unfinished workout older than this is filed away

/* ---------- saved data ---------- */
// weights: {exerciseId: lb}, log: finished workouts, now: the workout in progress, prev: the last one filed
let store = { weights: {}, log: [], now: null, prev: null, tip: true, you: null, asked: false };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ---------- plan helpers ---------- */
// A workout is a list of steps: 0 = run, 1..n = machines then floor work, then stretches, then breathing.
const moves = day => DAYS[day].plan.concat(FLOOR);
const bend = day => moves(day).length + 1;
const last = day => bend(day) + 1;
const exId = (day, i, now) => moves(day)[i - 1][now && now.swap[i] ? 1 : 0];
const holdTime = s => (GET_SET + s.hold) * (s.side ? 2 : 1);
const bendMins = day => Math.round(DAYS[day].stretch.reduce((t, id) => t + holdTime(STRETCH[id]), 0) / 60);
const pic = (id, f, alt) => `<img src="img/${id}-${f}.webp" alt="${alt}">`;
const pics = id => `<span class="pics ${frames(id)[1] ? '' : 'one'}">${frames(id).map(f => pic(id, f, '')).join('')}</span>`;
// The weight on screen: what was used last, or a light suggestion the first time.
const weight = id => store.weights[id] ?? firstWeight(EX[id], store.you);
const setsOf = (day, i, now) => i === 0 || i >= bend(day) ? 1 : EX[exId(day, i, now)].sets;
const isDone = (n, i) => (n.done[i] || 0) >= setsOf(n.day, i, n);
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const nextDay = () => store.log.length ? ORDER[(ORDER.indexOf(store.log.at(-1).day) + 1) % ORDER.length] : ORDER[0];

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
const MENU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/></svg>';
const LUNGS = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="var(--c)" opacity=".35"/><circle cx="50" cy="50" r="24" fill="var(--c)"/></svg>`;

/* ---------- screens ---------- */
let view = { name: 'home' }, slide = '';
function go(v, push) {
  view = v;
  if (push) history.pushState(v, ''); else history.replaceState(v, '');
  render(); scrollTo(0, 0);
}
addEventListener('popstate', e => { view = e.state || { name: 'home' }; if (view.name === 'step' && !store.now) view = { name: 'home' }; render(); });

function render() {
  const day = view.day || (store.now && store.now.day) || nextDay();
  $app.className = slide; slide = '';
  $app.innerHTML = ({ home, list, step, end, you })[view.name](day);
  const css = getComputedStyle($app.querySelector('.next') || $app.firstElementChild), plain = view.name === 'step' || view.name === 'you';
  document.querySelector('meta[name=theme-color]').content = css.getPropertyValue(plain ? '--bg' : '--c').trim();
  if (view.name === 'you') guess();
  if (view.name === 'step') warm(day);
  awake(view.name === 'step');
  tick();
}

function when(day) {
  const l = store.log.findLast(x => x.day === day);
  if (!l) return 'New';
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(l.at).setHours(0, 0, 0, 0)) / 864e5);
  return days < 1 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`;
}

// The chosen day fills the screen. The tiles under it work like tabs, always in the same order.
function home(day) {
  const d = DAYS[day], n = store.now, mine = n && n.day === day;
  const week = store.log.filter(l => Date.now() - l.at < 7 * 864e5).length;
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<div class="home">
    <div class="first"><section class="next ${day}">
      <header><span>${mine ? 'In progress' : week ? `${week} workout${week > 1 ? 's' : ''} in the last 7 days` : 'Ripped'}</span><button class="icon" data-do="you" aria-label="My size and fitness level">${PERSON}</button></header>
      <h1>${d.name}</h1>
      <p>${RUN_MILES} mile run, ${d.plan.length} exercises, mat work, stretches</p>
      <div class="hero" style="background-image:url(img/hero-${day}.webp)"></div>
      <button class="big" data-do="start" data-day="${day}">${mine ? 'Keep going' : n ? 'Start this instead' : 'Start'}</button>
      <button class="text" data-do="list" data-day="${day}">See the exercises</button>
    </section>
    <nav class="days" aria-label="Choose a workout">${ORDER.map(x => `<button class="${x}" data-do="pick" data-day="${x}" aria-pressed="${x === day}"><b>${DAYS[x].short}</b><small>${n && n.day === x ? 'In progress' : when(x)}</small></button>`).join('')}</nav></div>
    <div class="foot">
      ${store.tip && !installed ? `<p class="tip">Add this page to your home screen. It then opens full screen, works without signal, and keeps your weights safe. <button class="text" data-do="tip">Got it</button></p>` : ''}
      <p>Stop if a movement causes sharp shoulder pain. If the weakness or breathlessness is new or getting worse, see a doctor before you train.</p>
      <p>Drawings by <a href="https://github.com/everkinetic/data">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, adapted.</p>
    </div></div>`;
}

function list(day) {
  const d = DAYS[day], n = store.now && store.now.day === day ? store.now : null, busy = store.now && !n;
  const row = (i, pics, name, sub, num, unit, k) => `<li><button class="row ${n && isDone(n, i) ? 'did' : ''}" ${busy ? 'disabled' : ''} data-do="jump" data-day="${day}" data-i="${i}" ${k == null ? '' : `data-k="${k}"`}>
    ${pics}<span><b>${name}</b><small>${n && isDone(n, i) ? 'Done' : sub}</small></span><span class="n">${num}<small>${unit}</small></span></button></li>`;
  return `<div class="list ${day}">
    <header><button class="icon" data-do="back" aria-label="Back">${BACK}</button><h1>${d.name}</h1></header>
    <ol>${row(0, pics('run'), 'Run', 'Treadmill or track', RUN_MILES, 'miles')}
    ${moves(day).map((_, k) => {
      const i = k + 1, id = exId(day, i, n), e = EX[id], w = e.start && weight(id);
      return (k === d.plan.length ? '<li class="sec">On the mat</li>' : '') + row(i, pics(id),
        e.name, w ? `${w} lb${e.each ? ' each' : ''}` : e.kit, `${e.sets} × ${e.hold || e.reps}`, (e.hold ? 'sec' : 'reps') + (e.side ? ' a side' : ''));
    }).join('')}
    <li class="sec">Stretches, about ${bendMins(day)} minutes</li>
    ${d.stretch.map((id, k) => row(bend(day), pics(id), STRETCH[id].name, STRETCH[id].part, STRETCH[id].hold, 'sec' + (STRETCH[id].side ? ' a side' : ''), k)).join('')}
    ${row(last(day), `<span class="pics one">${LUNGS}</span>`, 'Breathe', 'Slow belly breaths', Math.round(BREATHS * (IN + OUT) / 60), 'min')}</ol>
    <div class="dock"><button class="big" data-do="start" data-day="${day}">${n ? 'Keep going' : busy ? 'Start this instead' : 'Start'}</button>${n ? '<button class="text" data-do="finish">Finish workout</button>' : ''}</div></div>`;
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
  if (n.i === bend(n.day)) return stretchStep(n);
  const id = exId(n.day, n.i, n), e = EX[id], did = n.done[n.i] || 0, caps = e.caps || ['Start', 'Finish'];
  const alt = EX[moves(n.day)[n.i - 1][n.swap[n.i] ? 0 : 1]];
  const fig = (f, cap) => `<figure>${pic(id, f, `${e.name}, ${f === 'a' ? 'first' : 'second'} position`)}<figcaption>${cap}</figcaption></figure>`;
  return `<div class="step ${n.day}">${bar(n)}
    <div class="pair ${e.hold ? 'one' : e.stack ? 'stack' : ''}">${e.hold ? fig('a', 'Hold and keep breathing') : fig('a', `<b>${caps[0]}</b> Breathe in`) + fig('b', `<b>${caps[1]}</b> Breathe out`)}</div>
    <h1>${e.name}</h1><p class="kit">${e.kit}</p>
    <div class="goal"><div class="reps"><strong id="count">${e.hold || e.reps}</strong><span id="unit">${e.hold ? 'sec' : 'reps'}${e.side ? '<br>each side' : ''}</span></div>
      <div class="dots">${Array.from({ length: e.sets }, (_, k) => `<button class="${k < did ? 'did' : k === did ? 'now' : ''}" data-do="set" data-k="${k + 1}" aria-label="Set ${k + 1}${k < did ? ', done' : ''}">${k + 1}</button>`).join('')}</div></div>
    ${e.start ? `<div class="load"><button data-do="less" aria-label="Less weight">−</button>
      <label><input id="w-${id}" data-w="${id}" type="number" inputmode="decimal" min="0" step="any" value="${weight(id)}" aria-label="Weight in pounds"> <span>lb${e.each ? ' each' : ''}</span></label>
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
  warmed[day] = [...moves(day).flat(), ...DAYS[day].stretch].flatMap(id => frames(id).map(f => Object.assign(new Image(), { src: `img/${id}-${f}.webp` })));
}

function runStep(n) {
  const prev = store.log.findLast(l => l.run);
  const live = n.run0 && !n.run;
  return `<div class="step mid ${n.day}">${bar(n)}
    <div class="pair one"><figure>${pic('run', 'a', 'Running on a treadmill')}</figure></div>
    <h1>Run ${RUN_MILES} miles</h1>
    <p class="clock" id="run">${mmss(n.run || 0)}</p>
    <p class="kit">${prev ? `Last time ${mmss(prev.run)}` : 'An easy pace, where you could still talk'}</p>
    <p class="cue">In for 3 steps, out for 3 steps. Breathe low, into your belly.</p>
    <button class="text" data-do="ran">${live ? 'Stop, don’t save a time' : 'Skip the run'}</button>
    <button class="big" data-do="${n.run ? 'next' : live ? 'runend' : 'runstart'}">${n.run ? 'Next' : live ? 'Finished' : 'Start run'}</button></div>`;
}

// Stretches run hands-free: get set, hold, switch sides, on to the next.
// n.st = {k: which stretch, el: seconds banked, t0: running since (0 = paused)}
function stretchStep(n) {
  const all = DAYS[n.day].stretch, st = n.st || (n.st = { k: 0, el: 0, t0: 0 }), id = all[st.k], s = STRETCH[id], two = frames(id).length > 1;
  return `<div class="step ${n.day}">${bar(n)}
    <div class="pair stretch ${two ? '' : 'one'}" id="art">${frames(id).map((f, i) => `<figure>${pic(id, f, s.name)}${two ? `<figcaption>${i ? 'Breathe in' : 'Breathe out'}</figcaption>` : ''}</figure>`).join('')}</div>
    <h1>${s.name}</h1><p class="kit">${s.part}, stretch ${st.k + 1} of ${all.length}</p>
    <div class="goal"><div class="reps"><strong id="count">${s.hold}</strong><span id="unit">sec${s.side ? '<br>each side' : ''}</span></div></div>
    <p class="cue">${s.cue}</p>
    <div class="ends"><button class="text" data-do="prevst" ${st.k ? '' : 'disabled'}>Previous</button><button class="text" data-do="nextst">${st.k + 1 < all.length ? 'Next stretch' : 'Finish stretches'}</button></div>
    ${st.t0 ? '<button class="big rest" data-do="pausest"><i id="fill"></i><span id="clock"></span></button>'
      : `<button class="big" data-do="playst">${st.el || st.k ? 'Keep going' : 'Start stretches'}</button>`}</div>`;
}

function stretchTo(k) {
  const n = store.now;
  if (k >= DAYS[n.day].stretch.length) { n.done[n.i] = 1; n.st = null; return show(last(n.day)); }
  n.st = { k: Math.max(0, k), el: 0, t0: n.st.t0 ? Date.now() : 0 }; touch(); render();
}

function tickStretch(n, now, put, $) {
  const st = n.st; if (!st || !st.t0) return;
  const s = STRETCH[DAYS[n.day].stretch[st.k]], t = st.el + (now - st.t0) / 1000, one = GET_SET + s.hold, total = holdTime(s);
  if (t >= total) { buzz(300); $say.textContent = 'Next stretch'; return stretchTo(st.k + 1); }
  const second = t >= one, u = t % one, ready = u < GET_SET, phase = (second ? 2 : 0) + (ready ? 0 : 1);
  if (st.phase !== phase) { if (st.phase != null) buzz(ready ? 200 : 80); st.phase = phase; }
  $('art').classList.toggle('flip', second);
  put('count', String(Math.ceil(ready ? s.hold : one - u)));
  put('clock', ready ? `${second ? 'Switch sides' : 'Get set'} ${Math.ceil(GET_SET - u)}` : s.side ? `Hold, ${second ? 'second' : 'first'} side` : 'Hold and breathe');
  $('fill').style.transform = `scaleX(${t / total})`;
}

// Height, weight and level, used only to suggest first weights. Stays on the phone.
function you() {
  const y = store.you || {}, ft = y.inches ? Math.floor(y.inches / 12) : '', inch = y.inches ? y.inches % 12 : '';
  const num = (id, label, v, unit, ph) => `<label for="${id}"><input id="${id}" type="number" inputmode="numeric" min="0" value="${v}" placeholder="${ph}" aria-label="${label}">${unit}</label>`;
  return `<form class="you chest" id="you"><header><h1>Set your starting weights</h1></header>
    <fieldset><legend>Height</legend>${num('ft', 'Feet', ft, 'ft', '0')}${num('inch', 'Inches', inch, 'in', '0')}</fieldset>
    <fieldset><legend>Weight</legend>${num('lb', 'Pounds', y.lb || '', 'lb', '0')}</fieldset>
    <fieldset class="levels"><legend>Right now I am</legend>${Object.entries(LEVELS).map(([k, l]) => `<label><input type="radio" name="level" value="${k}" ${k === (y.level || 'out') ? 'checked' : ''}><span>${l[0]}</span></label>`).join('')}</fieldset>
    <div id="guess" aria-live="polite"></div>
    ${Object.values(store.weights).some(Boolean) ? '<label class="wipe"><input type="checkbox" id="wipe"> Replace the weights I’ve already saved</label>' : ''}
    <button class="big" type="submit">Save</button><button class="text" type="button" data-do="skipyou">${store.you ? 'Cancel' : 'Skip, use light defaults'}</button></form>`;
}
function readYou() {
  const v = id => parseFloat(document.getElementById(id).value) || 0, inches = v('ft') * 12 + v('inch'), lb = v('lb');
  return inches >= 48 && inches <= 90 && lb >= 80 && lb <= 700 ? { inches, lb, level: document.querySelector('[name=level]:checked').value } : null;
}
function guess() {
  const y = readYou();
  document.getElementById('guess').innerHTML = y
    ? `<dl>${['chest-press', 'lat-pulldown', 'cable-row', 'shoulder-press'].map(id => `<div><dt>${EX[id].name}</dt><dd>${firstWeight(EX[id], y)} lb</dd></div>`).join('')}</dl><p>These are estimates, kept light on purpose. After your first set you should feel you could do 4 or 5 more reps. If not, go lighter.</p>`
    : '<p>Fill in your height and weight to see your numbers.</p>';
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
    <div><button class="big" data-do="home">Done</button>${store.prev && store.prev.touched === l.at && l.sets < l.of ? '<button class="text" data-do="resume">Not finished? Go back</button>' : ''}</div></div>`;
}

/* ---------- workout ---------- */
const begin = (day, i = 0) => { store.now = { day, i, done: {}, swap: {}, at: Date.now(), touched: Date.now() }; save(); };
const touch = () => { store.now.touched = Date.now(); save(); };

function file() {      // move the workout in progress into the log
  const n = store.now; let sets = 0, of = 0;
  for (let i = 1; i < bend(n.day); i++) { const s = setsOf(n.day, i, n); of += s; sets += Math.min(s, n.done[i] || 0); }
  if (sets || n.run) { store.log.push({ day: n.day, at: n.touched, sets, of, run: n.run || 0 }); store.prev = n; }
  store.now = null; save();
  return sets || n.run;
}

function show(i) {
  const n = store.now;
  if (n.st) Object.assign(n.st, { el: 0, t0: 0 });
  if (view.name === 'step' && i !== n.i) slide = i > n.i ? 'fwd' : 'rev';
  Object.assign(n, { i, hold: null, breath: null, rested: false }); touch(); go({ name: 'step' });
}

function advance() {   // next unfinished step, coming back for anything skipped
  const n = store.now, end = bend(n.day);
  if (n.i < end) {
    for (let k = n.i + 1; k < end; k++) if (!isDone(n, k)) return show(k);
    for (let k = 1; k < end; k++) if (!isDone(n, k)) return show(k);
  }
  show(isDone(n, end) ? last(n.day) : end);
}

function setDone(count) {
  const n = store.now, id = exId(n.day, n.i, n), e = EX[id], up = count > (n.done[n.i] || 0);
  n.done[n.i] = count; n.hold = null; n.rested = false;
  if (up && e.start) store.weights[id] = weight(id);
  n.rest = up ? Date.now() + (e.rest || REST) * 1000 : 0; n.restLen = e.rest || REST;
  touch();
  if (up && count >= e.sets) {
    advance();
    if (n.i >= bend(n.day)) n.rest = 0;
    $say.textContent = 'Next exercise';
  } else render();
}

function weigh(dir) {
  const n = store.now, id = exId(n.day, n.i, n);
  store.weights[id] = Math.max(0, weight(id) + dir * (EX[id].step || 5));
  touch(); render();
}

const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ---------- clock: everything counts from timestamps, so a locked phone keeps time ---------- */
const HOLD_SWITCH = 5;     // seconds to change sides in a hold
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
  if (n.i === bend(n.day)) return tickStretch(n, now, put, $);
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
  start: d => { if (!store.you && !store.asked) return go({ name: 'you', then: d.day }, view.name === 'home'); if (!store.now || store.now.day !== d.day) { if (store.now) file(); begin(d.day); } go({ name: 'step' }, view.name === 'home'); },
  list: d => go({ name: 'list', day: d.day }, true),
  jump: d => { if (!store.now) begin(d.day); if (d.k) store.now.st = { k: +d.k, el: 0, t0: 0 }; show(+d.i); },
  back: () => history.length > 1 ? history.back() : go({ name: 'home' }),
  home: () => go({ name: 'home' }),
  pick: d => { view = { name: 'home', day: d.day }; history.replaceState(view, ''); render(); },
  resume: () => { store.log.pop(); store.now = store.prev; store.prev = null; Object.assign(store.now, { rest: 0, run0: 0 }); show(store.now.i); },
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
  playst: () => { store.now.st.t0 = Date.now(); touch(); render(); },
  pausest: () => { const st = store.now.st; st.el += (Date.now() - st.t0) / 1000; st.t0 = 0; touch(); render(); },
  prevst: () => stretchTo(store.now.st.k - 1), nextst: () => stretchTo(store.now.st.k + 1),
  you: () => go({ name: 'you' }, true),
  skipyou: () => leaveYou(),
  breathe: () => { store.now.breath = Date.now(); touch(); render(); },
  finish,
};
function leaveYou() {
  store.asked = true; save();
  if (view.then) { const day = view.then; view = { name: 'you' }; acts.start({ day }); } else acts.back();
}
$app.addEventListener('submit', e => {
  e.preventDefault();
  const y = readYou();
  if (!y) { document.getElementById('guess').innerHTML = '<p class="bad">Check your height (4 ft or more) and weight (80 lb or more).</p>'; return; }
  if (document.getElementById('wipe')?.checked) store.weights = {};
  store.you = y; leaveYou();
});
$app.addEventListener('input', () => { if (view.name === 'you') guess(); });
$app.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) acts[b.dataset.do](b.dataset); });
$app.addEventListener('change', e => {
  const id = e.target.dataset.w; if (!id) return;
  const v = parseFloat(e.target.value);
  store.weights[id] = v >= 0 ? v : undefined; save(); if (!(v >= 0)) e.target.value = weight(id);
});
$app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.w) e.target.blur(); });

// Swipe sideways to look at the next or previous step.
let sx, sy;
$app.addEventListener('touchstart', e => { const t = e.touches[0]; sx = e.touches.length > 1 || t.clientX < 28 || t.clientX > innerWidth - 28 ? null : t.clientX; sy = t.clientY; }, { passive: true });
$app.addEventListener('touchend', e => {
  if (view.name !== 'step' || sx == null) return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, n = store.now;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 50 || n.hold || n.breath || (n.st && n.st.t0)) return;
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
if ('serviceWorker' in navigator && navigator.serviceWorker.controller)   // new version: pick it up unless mid-workout
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (view.name === 'home') location.reload(); }, { once: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

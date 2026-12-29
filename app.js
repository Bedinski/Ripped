'use strict';
const $app = document.getElementById('app'), $say = document.getElementById('say'), $ = id => document.getElementById(id);
const KEY = 'ripped';
const STALE = 5 * 3600e3;   // an unfinished workout older than this is filed away

/* ---------- saved data ---------- */
// weights: {exerciseId: lb}, log: finished workouts, now: the one in progress, prev: the last one filed,
// pref: {first choice: what the person swapped it to}
let store = { weights: {}, log: [], now: null, prev: null, pref: {}, tip: true, you: null, asked: false };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const touch = () => { if (store.now) store.now.touched = Date.now(); save(); };

/* ---------- plan helpers ---------- */
// Steps: 0 = run, 1..n = exercises, then stretches, then breathing.
const nextDay = () => ORDER[(ORDER.indexOf(store.log.at(-1)?.day) + 1) % ORDER.length];
let ui = { view: 'main', day: null, i: null };      // i = the open step before a workout has started
const day = () => store.now?.day || ui.day || nextDay();
const cur = () => store.now ? store.now.i : ui.i;
const plan = () => DAYS[day()].plan;
const bend = () => plan().length + 1, last = () => bend() + 1;
const idAt = i => { const s = plan()[i - 1], p = store.pref[s[0]]; return s.includes(p) ? p : s[0]; };
const exAt = i => EX[idAt(i)];
const setsOf = i => i > 0 && i < bend() ? exAt(i).sets : 1;
const did = i => store.now?.done[i] || 0;
const isDone = i => did(i) >= setsOf(i);
const steps = () => plan().map((_, k) => k + 1);
const total = () => steps().reduce((t, i) => t + setsOf(i), 0);
const doneSets = () => steps().reduce((t, i) => t + Math.min(setsOf(i), did(i)), 0);
const weight = id => store.weights[id] ?? firstWeight(EX[id], store.you);
const holdTime = s => (GET_SET + s.hold) * (s.side ? 2 : 1);
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const stretches = () => DAYS[day()].stretch;
const stretchMins = () => Math.round(stretches().reduce((t, id) => t + holdTime(STRETCH[id]), 0) / 60);
const breathMins = Math.round(BREATHS * (IN + OUT) / 60);
const mins = () => Math.round((steps().reduce((t, i) => t + exAt(i).sets * (45 * (exAt(i).side ? 1.6 : 1) + (exAt(i).rest || REST)), 0) / 60 + RUN_MILES * 11 + stretchMins() + breathMins) / 5) * 5;

const svg = (d, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${d}</svg>`;
const CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const MINUS = svg('<path d="M6 12h12"/>'), PLUS = svg('<path d="M6 12h12M12 6v12"/>');
const PERSON = svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.5-4 3.4-6 7.2-6s6.7 2 7.2 6"/>');
const LUNGS = '<i class="lungs"></i>';
const img = (id, f, alt = '') => `<img src="img/${id}-${f}.webp" alt="${alt}">`;

/* ---------- the workout, all on one screen ---------- */
function main() {
  const n = store.now, d = DAYS[day()], installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const week = store.log.filter(l => Date.now() - l.at < 7 * 864e5).length;
  return `<header class="top"><div><h1>${d.name}</h1><p id="sum">${n ? `${doneSets()} of ${total()} sets done` : `${plan().length} exercises, about ${mins()} min`}</p></div>
      ${n ? '' : `<div class="seg" role="group" aria-label="Choose a workout">${ORDER.map(x => `<button data-do="pick" data-day="${x}" aria-pressed="${x === day()}" aria-label="${DAYS[x].name}">${x.toUpperCase()}</button>`).join('')}</div>`}
      <button class="round" data-do="you" aria-label="My size and fitness level">${PERSON}</button></header>
    ${n ? `<div class="meter"><i style="width:${doneSets() / total() * 100}%"></i></div>` : ''}
    ${store.tip && !installed && !n ? `<div class="note"><p>Add Ripped to your home screen. It then works without signal and keeps your weights safe.</p><button data-do="tip">Got it</button></div>` : ''}
    <ol class="list">
      ${item(0, 'Run', `${RUN_MILES} miles, easy pace`, 'Cardio', img('run', 'a'), runBody)}
      ${steps().map(i => { const id = idAt(i), e = EX[id]; return item(i, e.name, `${e.sets} × ${e.hold ? e.hold + ' sec' : e.reps}${e.start ? `, ${weight(id)} lb` : ''}`, e.on, img(id, frames(id).at(-1)), exBody); }).join('')}
      ${item(bend(), 'Stretch', `${stretches().length} stretches, ${stretchMins()} min`, 'Cool down', img(stretches()[0], 'a'), stretchBody)}
      ${item(last(), 'Breathe', `Slow belly breaths, ${breathMins} min`, 'Cool down', LUNGS, breathBody)}
    </ol>
    ${n ? '<button class="quiet" data-do="finish">Finish workout</button>' : ''}
    <footer>${week && !n ? `<p>${week} workout${week > 1 ? 's' : ''} in the last 7 days.</p>` : ''}
      <p>Stop if a movement causes sharp shoulder pain. If weakness or breathlessness is new or getting worse, see a doctor before you train.</p>
      <p>Drawings by <a href="https://github.com/everkinetic/data">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, adapted.</p></footer>
    <div class="dock" id="dock"></div>`;
}

function item(i, name, sub, tag, pic, body) {
  const open = cur() === i, done = isDone(i), part = did(i);
  return `<li id="s${i}" class="${open ? 'open' : ''} ${done ? 'did' : ''}"><button class="row" data-do="open" data-i="${i}" aria-expanded="${open}">
    <span class="thumb">${pic}</span><span class="what"><b>${name}</b><small>${open ? tag : sub}</small></span>
    <span class="end">${done ? `<span class="tick" aria-label="Done">${CHECK}</span>` : part ? `${part}/${setsOf(i)}` : open ? '' : tag}</span></button>
    ${open ? `<div class="body">${body(i)}</div>` : ''}</li>`;
}

const figs = (id, name, caps) => `<div class="figs ${frames(id)[1] ? EX[id]?.stack ? 'stack' : '' : 'one'}" id="figs">${frames(id).map((f, k) => `<figure>${img(id, f, `${name}, position ${k + 1}`)}${caps ? `<figcaption>${caps[k]}</figcaption>` : ''}</figure>`).join('')}</div>`;

function exBody(i) {
  const id = idAt(i), e = EX[id], c = did(i), slot = plan()[i - 1], caps = e.caps || ['Start', 'Finish'];
  return `${figs(id, e.name, e.hold ? null : caps)}
    <div class="ctl"><div><h2>${e.hold ? `Hold ${e.hold} sec` : `${e.reps} reps`}${e.side ? ' each side' : ''}</h2>
      <div class="sets">${Array.from({ length: e.sets }, (_, k) => `<button class="${k < c ? 'on' : k === c ? 'next' : ''}" data-do="set" data-k="${k + 1}" aria-label="Set ${k + 1}${k < c ? ', done' : ''}">${k < c ? CHECK : k + 1}</button>`).join('')}</div></div>
    ${e.start ? `<div class="wt"><h2>${e.each ? 'lb in each hand' : 'Weight in lb'}</h2><div class="load"><button data-do="less" aria-label="Less weight">${MINUS}</button><input data-w="${id}" type="number" inputmode="decimal" min="0" step="any" value="${weight(id)}" aria-label="Weight in pounds"><button data-do="more" aria-label="More weight">${PLUS}</button></div></div>` : ''}</div>
    <p class="cue">${e.cue}</p>
    <h2 class="or">Swap if it’s taken</h2><div class="swap" role="group" aria-label="Swap this exercise">${slot.map(x => `<button data-do="swap" data-id="${x}" aria-pressed="${x === id}">${EX[x].name}</button>`).join('')}</div>`;
}

function runBody() {
  const n = store.now, prev = store.log.findLast(l => l.run);
  return `${figs('run', 'Running on a treadmill')}
    <div class="ctl"><div><h2>${prev ? `Last time ${mmss(prev.run)}` : 'Time'}</h2><p class="clock" id="run">${mmss(n?.run || (n?.run0 ? (Date.now() - n.run0) / 1000 : 0))}</p></div>
    ${isDone(0) ? '' : `<button class="pill" data-do="skiprun">${n?.run0 ? 'Stop without a time' : 'Skip the run'}</button>`}</div>
    <p class="cue">In for 3 steps, out for 3 steps. Breathe low, into your belly.</p>`;
}

// Stretches run hands-free: get set, hold, switch sides, on to the next.
// st = {k: which stretch, el: seconds banked, t0: running since (0 = paused)}
const stOf = () => store.now?.st || { k: 0, el: 0, t0: 0 };
function stretchBody() {
  const st = stOf(), id = stretches()[st.k], s = STRETCH[id];
  return `${figs(id, s.name, frames(id)[1] ? ['Breathe out', 'Breathe in'] : null)}
    <div class="ctl"><div><h2>${s.part}</h2><p class="name">${s.name}</p></div><p class="clock" id="count">${s.hold}</p></div>
    <p class="cue">${s.cue}</p>
    <div class="strip">${stretches().map((x, k) => `<button data-do="stretch" data-k="${k}" aria-pressed="${k === st.k}" aria-label="${STRETCH[x].name}">${img(x, 'a')}</button>`).join('')}</div>`;
}

function breathBody() {
  return `<div class="breath ${store.now?.breath ? 'live' : ''}"><div><b id="word">Ready</b></div></div>
    <p class="cue">In through your nose for ${IN}, out through your mouth for ${OUT}. Let your belly rise first and keep your shoulders loose.</p>`;
}

/* ---------- the bar at the bottom: always says what is next ---------- */
function dock() {
  const el = $('dock'), n = store.now, i = cur(), now = Date.now(); if (!el) return;
  const put = (a, b, label, act, cls = '') => { el.className = 'dock ' + cls; el.innerHTML = `<i id="fill"></i><button class="say" data-do="find"><b id="da">${a}</b><small id="db">${b}</small></button><button class="go" data-do="${act}">${label}</button>`; };
  if (i == null) return n ? put(DAYS[day()].name, `${doneSets()} of ${total()} sets done`, 'Continue', 'next') : put(DAYS[day()].name, 'Starts with the run', 'Start', 'start');
  if (n?.rest > now) { const more = i > 0 && i < bend(); return put('Rest', more ? `Then set ${did(i) + 1}, ${exAt(i).name.toLowerCase()}` : 'Then stretch', 'Skip', 'unrest', 'timed'); }
  if (i === 0) return isDone(0) ? put('Run', n.run ? mmss(n.run) : 'Skipped', 'Next', 'next') : n?.run0 ? put('Running', `${RUN_MILES} miles`, 'Finish', 'runend') : put('Run', `${RUN_MILES} miles`, 'Start', 'runstart');
  if (i === last()) return n?.breath ? put('Breathe', '', 'Finish', 'finish', 'timed') : put('Breathe', `${breathMins} minutes`, 'Start', 'breathe');
  if (i === bend()) { const st = stOf(), s = STRETCH[stretches()[st.k]]; return st.t0 ? put(s.name, '', 'Pause', 'pausest', 'timed') : put(s.name, `${st.k + 1} of ${stretches().length}`, st.el || st.k ? 'Resume' : 'Start', 'playst'); }
  const e = exAt(i), c = did(i);
  if (n?.hold) return put('Hold', '', 'Stop', 'unhold', 'timed');
  if (c >= e.sets) return put(e.name, 'All sets done', 'Next', 'next');
  put(e.name, `Set ${c + 1} of ${e.sets}`, e.hold ? 'Start' : 'Done', e.hold ? 'hold' : 'did');
}

/* ---------- other screens ---------- */
function you() {      // height, weight and level, used only to suggest first weights. Stays on the phone.
  const y = store.you || {}, ft = y.inches ? Math.floor(y.inches / 12) : '', inch = y.inches ? y.inches % 12 : '';
  const num = (id, label, v, unit) => `<label><input id="${id}" type="number" inputmode="numeric" min="0" value="${v}" placeholder="0" aria-label="${label}">${unit}</label>`;
  return `<form class="you"><header class="top"><div><h1>Starting weights</h1><p>Used for suggestions. Stays on your phone.</p></div></header>
    <fieldset><legend>Height</legend>${num('ft', 'Feet', ft, 'ft')}${num('inch', 'Inches', inch, 'in')}</fieldset>
    <fieldset><legend>Weight</legend>${num('lb', 'Pounds', y.lb || '', 'lb')}</fieldset>
    <fieldset class="seg wide"><legend>Right now I am</legend>${Object.entries(LEVELS).map(([k, l]) => `<label><input type="radio" name="level" value="${k}" ${k === (y.level || 'out') ? 'checked' : ''}><span>${l[0]}</span></label>`).join('')}</fieldset>
    <div id="guess" aria-live="polite"></div>
    ${Object.values(store.weights).some(Boolean) ? '<label class="wipe"><input type="checkbox" id="wipe"> Replace the weights I’ve already saved</label>' : ''}
    <button class="main" type="submit">Save</button><button class="quiet" type="button" data-do="leave">${store.you ? 'Cancel' : 'Use light defaults'}</button></form>`;
}
function readYou() {
  const v = id => parseFloat($(id).value) || 0, inches = v('ft') * 12 + v('inch'), lb = v('lb');
  return inches >= 48 && inches <= 90 && lb >= 80 && lb <= 700 ? { inches, lb, level: document.querySelector('[name=level]:checked').value } : null;
}
function guess() {
  const y = readYou();
  $('guess').innerHTML = y ? `<dl>${['chest-press', 'lat-pulldown', 'leg-press', 'shoulder-press'].map(id => `<div><dt>${EX[id].name}</dt><dd>${firstWeight(EX[id], y)} lb</dd></div>`).join('')}</dl><p>Kept light on purpose. After your first set you should feel you could do 4 or 5 more reps. If not, go lighter.</p>`
    : '<p>Fill in your height and weight to see your numbers.</p>';
}

function end() {
  const l = store.log.at(-1), undo = store.prev?.touched === l.at && l.sets < l.of;
  return `<div class="done"><span class="seal">${CHECK}</span><h1>Workout logged</h1>
    <dl><div><dt>Sets</dt><dd>${l.sets} of ${l.of}</dd></div>${l.run ? `<div><dt>${RUN_MILES} mile run</dt><dd>${mmss(l.run)}</dd></div>` : ''}<div><dt>Next time</dt><dd>${DAYS[nextDay()].name}</dd></div></dl>
    <p>If every rep of an exercise felt easy, add a step of weight next time. If your shoulders are sore, leave it as it is.</p>
    <button class="main" data-do="home">Done</button>${undo ? '<button class="quiet" data-do="resume">Not finished? Go back</button>' : ''}</div>`;
}

/* ---------- drawing the screen ---------- */
function render() {
  $app.innerHTML = ({ main, you, end })[ui.view]();
  if (ui.view === 'you') guess();
  dock(); tick(); awake(ui.view === 'main' && !!store.now);
}
function show(view) { ui.view = view; render(); scrollTo(0, 0); }

// Open a step where it stands. The list stays put under the finger, then glides so the open card is in view.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function openAt(i) {
  const n = store.now, before = $('s' + i)?.getBoundingClientRect().top;
  if (n) { if (n.st) Object.assign(n.st, { el: 0, t0: 0 }); Object.assign(n, { i, hold: null, breath: null }); touch(); } else ui.i = i;
  render();
  if (i == null) return;
  const li = $('s' + i); if (before != null) scrollBy(0, li.getBoundingClientRect().top - before);
  li.classList.add('fresh'); focusCard(li);
}
function focusCard(li) {
  const r = li.getBoundingClientRect(), room = innerHeight - $('dock').offsetHeight - 24;
  if (r.top < 8 || r.bottom > room) scrollTo({ top: scrollY + r.top - Math.max(8, Math.min(60, room - r.height)), behavior: calm.matches ? 'auto' : 'smooth' });
}

/* ---------- workout ---------- */
function need() {      // the first real action starts the workout
  if (!store.now) { store.now = { day: day(), i: ui.i, done: {}, at: Date.now(), touched: Date.now() }; ui.i = ui.day = null; save(); }
  return store.now;
}
function next() {      // next unfinished step, coming back for anything skipped
  const n = need(), i = n.i ?? -1, all = steps(), k = all.find(x => x > i && !isDone(x)) ?? all.find(x => !isDone(x));
  openAt(i === -1 && !isDone(0) && !doneSets() ? 0 : k ?? (isDone(bend()) ? last() : bend()));
}
function setDone(count) {
  const n = need(), i = n.i, id = idAt(i), e = EX[id], up = count > did(i);
  n.done[i] = count; n.hold = null; n.restLen = e.rest || REST; n.rest = up ? Date.now() + n.restLen * 1000 : 0;
  if (up && e.start) store.weights[id] = weight(id);
  touch();
  if (up && count >= e.sets) { if (steps().every(isDone)) n.rest = 0; next(); $say.textContent = 'Next exercise'; } else render();
}
function weigh(dir) {
  const id = idAt(cur()); store.weights[id] = Math.max(0, weight(id) + dir * (EX[id].step || 5)); touch();
  document.querySelector('.load input').value = weight(id);
}
function stretchTo(k) {
  const n = need(), going = n.st?.t0;
  if (k >= stretches().length) { n.done[bend()] = 1; n.st = null; return openAt(last()); }
  n.st = { k, el: 0, t0: going ? Date.now() : 0 }; touch(); render();
}
function file() {      // move the workout in progress into the log
  const n = store.now, sets = doneSets(), of = total(), any = sets || n.run;
  if (any) { store.log.push({ day: n.day, at: n.touched, sets, of, run: n.run || 0 }); store.prev = n; }
  store.now = null; ui.i = ui.day = null; save();
  return any;
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ---------- clock: everything counts from timestamps, so a locked phone keeps time ---------- */
const HOLD_SWITCH = 5;     // seconds to change sides in a hold
const put = (id, t) => { const el = $(id); if (el && el.textContent !== t) el.textContent = t; };
const fill = x => { const f = $('fill'); if (f) f.style.transform = `scaleX(${Math.min(1, Math.max(0, x))})`; };
function tick() {
  const n = store.now, now = Date.now(), i = cur();
  if (!n || ui.view !== 'main') return;
  if (n.rest && n.rest <= now) { n.rest = 0; save(); buzz([200, 100, 200]); $say.textContent = 'Rest over'; dock(); $('dock').classList.add('ping'); }
  if (n.run0 && !n.run && !isDone(0)) put('run', mmss((now - n.run0) / 1000));
  if (i == null) return;
  if (n.rest) { const left = (n.rest - now) / 1000; put('da', `Rest ${mmss(Math.ceil(left))}`); return fill(left / n.restLen); }
  if (i === last() && n.breath) {
    const s = (now - n.breath) / 1000, k = Math.floor(s / (IN + OUT));
    if (k >= BREATHS) { buzz(300); return acts.finish(); }
    put('word', s % (IN + OUT) < IN ? 'In' : 'Out'); put('db', `${BREATHS - k} breath${BREATHS - k === 1 ? '' : 's'} left`); return fill(s / (BREATHS * (IN + OUT)));
  }
  if (i === bend() && n.st?.t0) {
    const st = n.st, s = STRETCH[stretches()[st.k]], t = st.el + (now - st.t0) / 1000, one = GET_SET + s.hold;
    if (t >= holdTime(s)) { buzz(300); $say.textContent = 'Next stretch'; return stretchTo(st.k + 1); }
    const second = t >= one, u = t % one, ready = u < GET_SET, phase = (second ? 2 : 0) + (ready ? 0 : 1);
    if (st.phase !== phase) { if (st.phase != null) buzz(ready ? 200 : 80); st.phase = phase; }
    $('figs').classList.toggle('flip', second); put('count', String(Math.ceil(ready ? s.hold : one - u)));
    put('db', ready ? `${second ? 'Switch sides' : 'Get set'}, ${Math.ceil(GET_SET - u)}` : s.side ? `Hold, ${second ? 'second' : 'first'} side` : 'Hold and breathe'); return fill(t / holdTime(s));
  }
  if (n.hold) {
    const e = exAt(i), s = (now - n.hold) / 1000, all = e.side ? e.hold * 2 + HOLD_SWITCH : e.hold;
    if (s >= all) { buzz(300); return setDone(did(i) + 1); }
    const phase = s < e.hold ? 0 : s < e.hold + HOLD_SWITCH ? 1 : 2;
    if (n.phase !== phase) { if (phase) buzz(200); n.phase = phase; }
    put('da', `${phase === 1 ? 'Switch' : 'Hold'} ${Math.ceil(phase === 0 ? e.hold - s : phase === 1 ? e.hold + HOLD_SWITCH - s : all - s)}`);
    put('db', phase === 1 ? 'Change sides' : e.side ? `${phase ? 'Second' : 'First'} side` : 'Keep breathing'); fill(s / all);
  }
}
setInterval(tick, 200);

/* ---------- taps ---------- */
const acts = {
  start: () => { if (!store.you && !store.asked) { ui.then = true; return acts.you(); } next(); },
  pick: d => { ui.day = d.day; ui.i = null; render(); },
  open: d => openAt(+d.i === cur() ? null : +d.i),
  find: () => { const li = $('s' + cur()); if (li) focusCard(li); },
  next, finish: () => show(file() ? 'end' : 'main'), home: () => show('main'),
  resume: () => { store.log.pop(); store.now = store.prev; store.prev = null; Object.assign(store.now, { rest: 0, hold: null, breath: null }); show('main'); openAt(store.now.i); },
  tip: () => { store.tip = false; save(); render(); },
  runstart: () => { need().run0 = Date.now(); touch(); render(); },
  runend: () => { const n = store.now; n.run = Math.round((Date.now() - n.run0) / 1000); n.done[0] = 1; touch(); next(); },
  skiprun: () => { const n = need(); n.run0 = 0; n.done[0] = 1; touch(); next(); },
  did: () => setDone(did(cur()) + 1),
  set: d => setDone(+d.k <= did(cur()) ? d.k - 1 : +d.k),
  hold: () => { Object.assign(need(), { hold: Date.now(), phase: 0, rest: 0 }); touch(); dock(); tick(); },
  unhold: () => { store.now.hold = null; touch(); dock(); },
  unrest: () => { store.now.rest = 0; save(); dock(); },
  less: () => weigh(-1), more: () => weigh(1),
  swap: d => { store.pref[plan()[cur() - 1][0]] = d.id; if (store.now) store.now.hold = null; touch(); render(); },
  playst: () => { const n = need(); n.rest = 0; n.st = { ...stOf(), t0: Date.now() }; touch(); render(); },
  pausest: () => { const st = store.now.st; st.el += (Date.now() - st.t0) / 1000; st.t0 = 0; touch(); render(); },
  stretch: d => stretchTo(+d.k),
  breathe: () => { const n = need(); n.rest = 0; n.breath = Date.now(); touch(); render(); },
  you: () => { history.pushState({ you: 1 }, ''); show('you'); },
  leave: () => history.back(),
};
addEventListener('popstate', () => {      // leaving the size screen, by its buttons or the phone's back button
  if (ui.view !== 'you') return;
  store.asked = true; save(); const then = ui.then; ui.then = false; show('main'); if (then) next();
});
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
});
$app.addEventListener('focusin', e => { if (e.target.dataset.w) e.target.select(); });
$app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.w) e.target.blur(); });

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
if (store.now && !DAYS[store.now.day]) {      // left open in an older version that split the muscles by day
  const n = store.now, sets = Object.entries(n.done).reduce((t, [i, c]) => t + (+i ? +c : 0), 0);
  if (sets || n.run) store.log.push({ day: n.day, at: n.touched, sets, of: sets, run: n.run || 0 });
  store.now = null; save();
}
if (store.now && Date.now() - store.now.touched > STALE) file();
history.replaceState(null, ''); render();
if (store.now?.i != null) focusCard($('s' + store.now.i));
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && navigator.serviceWorker.controller)   // new version: pick it up unless mid-workout
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!store.now && ui.view === 'main') location.reload(); }, { once: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

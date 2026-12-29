// The workout plan. Edit this file to change exercises, sets, reps or rest.
// Pictures live in img/<id>-a.webp (start) and img/<id>-b.webp (finish).
//   kit    what it needs, for whoever edits this        sets/reps  the target
//   side   true = reps are per side           hold       seconds, instead of reps
//   start  light first-time weight in lb      step       how much to go up by
//   part   first-time weight as a share of body size, used once the person fills in height and weight
//   caps   words under the two pictures, when they are not Start and Finish
//   stack  very wide drawing, stack the pair  each       weight is per dumbbell
const EX = {
  'chest-press':    { name: 'Chest press', kit: 'Machine', sets: 3, reps: 10, start: 40, part: .25, rest: 90, cue: 'Handles level with mid-chest. Shoulder blades pulled back.' },
  'db-bench':       { name: 'Dumbbell bench press', kit: 'Dumbbells and flat bench', sets: 3, reps: 10, start: 15, part: .09, each: true, rest: 90, cue: 'Lie flat. Elbows about 45 degrees from your sides.' },
  'pec-fly':        { name: 'Pec fly', kit: 'Machine', sets: 3, reps: 12, start: 30, part: .2, cue: 'Stop where you feel a mild stretch. Don’t let it pull you back.' },
  'cable-fly':      { name: 'Cable fly', kit: 'Cables and bench', sets: 3, reps: 12, start: 10, part: .06, each: true, cue: 'Slight bend in the elbows, like hugging a barrel.' },
  'incline-press':  { name: 'Incline chest press', kit: 'Machine', sets: 3, reps: 10, start: 30, part: .19, rest: 90, cue: 'Keep your back on the pad and your shoulders down.' },
  'db-incline':     { name: 'Incline dumbbell press', kit: 'Dumbbells and incline bench', sets: 3, reps: 10, start: 10, part: .075, each: true, rest: 90, cue: 'Bench at a low incline. Press up over your upper chest.' },
  'ext-rotation':   { name: 'Rotate out', kit: 'Cable, low handle', sets: 2, reps: 15, side: true, start: 5, step: 2.5, rest: 40, cue: 'Elbow stays pinned to your side. Slow and very light.' },
  'int-rotation':   { name: 'Rotate in', kit: 'Cable, low handle', sets: 2, reps: 15, side: true, start: 5, step: 2.5, rest: 40, cue: 'Elbow stays pinned to your side. Pull across your belly.' },
  'cable-crunch':   { name: 'Seated cable crunch', kit: 'Cable with rope', sets: 3, reps: 15, start: 30, part: .18, rest: 45, cue: 'Curl your ribs toward your hips. Don’t pull with your arms.' },
  'crunch':         { name: 'Crunch', kit: 'Mat and bench', sets: 3, reps: 15, rest: 45, stack: true, cue: 'Small lift. Keep your chin off your chest.' },
  'side-plank':     { name: 'Side plank', kit: 'Mat', sets: 2, hold: 20, side: true, rest: 45, cue: 'Hips up, body in one straight line.' },
  'bridge':         { name: 'Bridge', kit: 'Mat', sets: 2, reps: 15, rest: 45, stack: true, cue: 'Push through your heels and squeeze at the top.' },
  'lat-pulldown':   { name: 'Lat pulldown', kit: 'Machine', sets: 3, reps: 10, start: 50, part: .28, rest: 90, cue: 'Pull to your upper chest, never behind your neck.' },
  'close-pulldown': { name: 'Close-grip pulldown', kit: 'Machine, V handle', sets: 3, reps: 10, start: 50, part: .28, rest: 90, cue: 'Drive your elbows down to your ribs.' },
  'cable-row':      { name: 'Seated row', kit: 'Machine', sets: 3, reps: 12, start: 50, part: .28, rest: 90, cue: 'Sit tall. Squeeze your shoulder blades together.' },
  'db-row':         { name: 'One-arm dumbbell row', kit: 'Dumbbell and flat bench', sets: 3, reps: 12, side: true, start: 20, part: .13, rest: 90, cue: 'Flat back. Pull your elbow toward the ceiling.' },
  'straight-arm':   { name: 'Straight-arm pulldown', kit: 'Cable, high bar', sets: 3, reps: 12, start: 20, part: .12, cue: 'Arms stay long. Sweep the bar down to your thighs.' },
  'tbar-row':       { name: 'T-bar row', kit: 'Machine', sets: 3, reps: 10, start: 25, part: .15, rest: 90, cue: 'Flat back, bend at the hips. Pull to your belly.' },
  'rear-delt':      { name: 'Rear shoulder raise', kit: 'Two low cables', sets: 3, reps: 12, start: 5, part: .027, step: 2.5, each: true, rest: 45, cue: 'Lead with your elbows. Stop at shoulder height.' },
  'db-rear-delt':   { name: 'Dumbbell rear raise', kit: 'Dumbbells and incline bench', sets: 3, reps: 12, start: 5, part: .027, step: 2.5, each: true, rest: 45, cue: 'Rest your forehead on the bench. Lift out to the sides.' },
  'back-extension': { name: 'Back extension', kit: 'Back extension bench', sets: 3, reps: 12, rest: 45, cue: 'Rise until your body is straight. Don’t arch past that.' },
  'superman':       { name: 'Superman', kit: 'Mat', sets: 3, reps: 12, rest: 45, stack: true, cue: 'Lift arms and legs a few inches and pause.' },
  'hip-raise':      { name: 'Hip raise', kit: 'Mat', sets: 3, reps: 12, rest: 45, cue: 'Curl your hips off the floor. Lower slowly.' },
  'leg-raise':      { name: 'Leg raise', kit: 'Mat', sets: 3, reps: 10, rest: 45, cue: 'Keep your lower back pressed down. Bend your knees if it lifts.' },
  'shoulder-press': { name: 'Shoulder press', kit: 'Machine', sets: 3, reps: 10, start: 20, part: .13, rest: 90, cue: 'Go light. Lower only as far as feels comfortable.' },
  'db-press':       { name: 'Dumbbell shoulder press', kit: 'Dumbbells and bench', sets: 3, reps: 10, start: 10, part: .06, each: true, rest: 90, cue: 'Elbows slightly in front of you, not straight out.' },
  'lateral-raise':  { name: 'Side raise', kit: 'Dumbbells', sets: 3, reps: 12, start: 5, part: .027, step: 2.5, each: true, cue: 'Stop at shoulder height. Keep your neck relaxed.' },
  'front-raise':    { name: 'Front raise', kit: 'Cable, low handle', sets: 3, reps: 10, side: true, start: 5, part: .027, step: 2.5, cue: 'Lift to shoulder height, no higher.' },
  'bicycle':        { name: 'Bicycle crunch', kit: 'Mat', sets: 3, reps: 10, side: true, rest: 45, stack: true, cue: 'Slow. Bring elbow and opposite knee together.' },
  'decline-crunch': { name: 'Decline crunch', kit: 'Decline bench', sets: 3, reps: 12, rest: 45, cue: 'Curl up, then lower slowly.' },
  'leg-press':      { name: 'Leg press', kit: 'Machine', sets: 3, reps: 12, start: 90, part: .5, step: 10, rest: 90, caps: ['Bend', 'Press'], cue: 'Keep your lower back on the pad. Don’t lock your knees.' },
  'db-squat':       { name: 'Dumbbell squat', kit: 'Dumbbells', sets: 3, reps: 10, start: 15, part: .08, each: true, rest: 90, caps: ['Down', 'Up'], cue: 'Start standing. Sit back, chest up, heels on the floor.' },
  'leg-curl':       { name: 'Leg curl', kit: 'Machine, lying down', sets: 3, reps: 12, start: 30, part: .17, cue: 'Pull your heels to your seat. Hips stay on the pad.' },
  'deadlift':       { name: 'Deadlift', kit: 'Barbell', sets: 3, reps: 10, start: 45, rest: 90, caps: ['Down', 'Up'], cue: 'Start standing. Push your hips back, flat back, bar close to your legs. An empty bar is 45 lb.' },
  'cable-curl':     { name: 'Biceps curl', kit: 'Cable, low bar', sets: 2, reps: 12, start: 20, part: .12, rest: 45, cue: 'Elbows stay at your sides. Lower slowly.' },
  'db-curl':        { name: 'Dumbbell curl', kit: 'Dumbbells', sets: 2, reps: 12, start: 10, part: .055, each: true, rest: 45, cue: 'Elbows stay at your sides. No swinging.' },
  'pushdown':       { name: 'Triceps pushdown', kit: 'Cable, high bar', sets: 2, reps: 12, start: 20, part: .13, rest: 45, cue: 'Elbows stay at your sides. Push until your arms are straight.' },
  'kickback':       { name: 'Triceps kickback', kit: 'Dumbbell and flat bench', sets: 2, reps: 12, side: true, start: 5, part: .03, step: 2.5, rest: 45, cue: 'Upper arm level and still. Straighten your arm behind you.' },
  'calf-raise':     { name: 'Calf raise', kit: 'Standing machine', sets: 2, reps: 15, start: 50, part: .3, step: 10, rest: 45, caps: ['Down', 'Up'], cue: 'Balls of your feet on the step. Rise tall, lower slowly.' },
  'calf-press':     { name: 'Calf press', kit: 'Leg press machine', sets: 2, reps: 15, start: 70, part: .4, step: 10, rest: 45, caps: ['Stretch', 'Push'], cue: 'Only your ankles move. Legs almost straight, knees soft.' },
  'leg-extension':  { name: 'Leg extension', kit: 'Mat', sets: 2, reps: 10, side: true, rest: 30, stack: true, cue: 'Press your lower back into the mat. Reach one leg out long, then switch.' },
};

// Stretches. hold = seconds per side, two = has two pictures.
const STRETCH = {
  'knee-chest':  { name: 'Knee to chest', part: 'Lower back', side: true, hold: 20, cue: 'Hug one knee in. Keep the other leg long.' },
  'childs-pose': { name: 'Child’s pose', part: 'Back', hold: 30, cue: 'Knees wide, hips back, arms long. Breathe into your back.' },
  'cat-cow':     { name: 'Cat and cow', two: true, part: 'Back', hold: 40, cue: 'Breathe out and round up. Breathe in and let your belly drop.' },
  'twist':       { name: 'Lying twist', part: 'Back', side: true, hold: 20, cue: 'Drop both knees to one side. Keep both shoulders on the mat.' },
  'hamstring':   { name: 'Hamstring stretch', part: 'Back of leg', side: true, hold: 20, cue: 'One leg out, one tucked in. Lean from your hips, only as far as is easy.' },
  'hip-flexor':  { name: 'Kneeling lunge', part: 'Front of hip', side: true, hold: 20, cue: 'Tuck your hips under and ease forward.' },
  'quad':        { name: 'Quad stretch', part: 'Front of leg', side: true, hold: 20, cue: 'Hold a wall. Pull your heel toward your seat, knees together.' },
  'calf':        { name: 'Calf stretch', part: 'Calf', side: true, hold: 20, cue: 'Hands on a wall. Back leg straight, heel down.' },
  'neck-side':   { name: 'Neck tilt', part: 'Side of neck', side: true, hold: 20, cue: 'Ear toward your shoulder. Rest the hand there, don’t pull.' },
  'neck-turn':   { name: 'Neck turn', part: 'Neck', side: true, hold: 15, cue: 'Look slowly over one shoulder. Keep your shoulders low.' },
  'neck-down':   { name: 'Chin to chest', part: 'Back of neck', hold: 20, cue: 'Let your head hang forward. Only the weight of your hand.' },
  'cross-body':  { name: 'Arm across', part: 'Back of shoulder', side: true, hold: 20, cue: 'Draw your arm across your chest. Shoulder stays down.' },
  'chest-door':  { name: 'Doorway chest stretch', part: 'Chest', side: true, hold: 20, cue: 'Forearm on a post or door frame, then turn gently away.' },
};

// a and b take turns. Each one trains the whole body, with extra core, shoulders, chest and back, and
// neighbours use different muscles. The focus workouts are short extras for one area.
// Each line is the exercise, then what to swap to when it is taken.
const DAYS = {
  a: { name: 'Full body A', plan: [
    ['leg-press', 'db-squat'],
    ['chest-press', 'db-bench', 'pec-fly'],
    ['cable-row', 'db-row', 'tbar-row'],
    ['cable-crunch', 'decline-crunch', 'crunch'],
    ['shoulder-press', 'db-press'],
    ['cable-curl', 'db-curl'],
    ['ext-rotation', 'int-rotation'],
    ['side-plank', 'bridge'],
    ['leg-raise', 'leg-extension'],
  ], stretch: ['knee-chest', 'childs-pose', 'hamstring', 'quad', 'neck-side', 'cross-body', 'chest-door'] },
  b: { name: 'Full body B', plan: [
    ['lat-pulldown', 'close-pulldown', 'straight-arm'],
    ['incline-press', 'db-incline', 'cable-fly'],
    ['leg-curl', 'deadlift'],
    ['lateral-raise', 'front-raise'],
    ['back-extension', 'superman'],
    ['pushdown', 'kickback'],
    ['rear-delt', 'db-rear-delt'],
    ['calf-raise', 'calf-press'],
    ['hip-raise', 'crunch'],
    ['bicycle', 'decline-crunch'],
  ], stretch: ['twist', 'cat-cow', 'hip-flexor', 'calf', 'neck-turn', 'neck-down', 'chest-door'] },
  core: { name: 'Core focus', tab: 'Core', plan: [
    ['cable-crunch', 'decline-crunch', 'crunch'],
    ['back-extension', 'superman'],
    ['leg-raise', 'leg-extension'],
    ['side-plank', 'bridge'],
    ['bicycle'],
    ['hip-raise'],
  ], stretch: ['childs-pose', 'cat-cow', 'twist'] },
  chest: { name: 'Chest focus', tab: 'Chest', plan: [
    ['chest-press', 'db-bench'],
    ['incline-press', 'db-incline'],
    ['pec-fly', 'cable-fly'],
    ['pushdown', 'kickback'],
  ], stretch: ['chest-door', 'cross-body', 'childs-pose'] },
  shoulders: { name: 'Shoulder focus', tab: 'Shoulders', plan: [
    ['shoulder-press', 'db-press'],
    ['rear-delt', 'db-rear-delt'],
    ['lateral-raise', 'front-raise'],
    ['ext-rotation'],
    ['int-rotation'],
  ], stretch: ['cross-body', 'chest-door', 'neck-side'] },
  back: { name: 'Back focus', tab: 'Back', plan: [
    ['lat-pulldown', 'close-pulldown'],
    ['cable-row', 'db-row', 'tbar-row'],
    ['straight-arm'],
    ['back-extension', 'superman'],
    ['cable-curl', 'db-curl'],
  ], stretch: ['knee-chest', 'childs-pose', 'cat-cow'] },
};
const ORDER = ['a', 'b'];
const FOCUS = ['core', 'chest', 'shoulders', 'back'];
const RUN_MILES = 2;
const REST = 60;          // seconds between sets unless the exercise says otherwise
const BREATHS = 12;       // finishing breaths
const IN = 4, OUT = 6;    // seconds

// First-time weights. Muscle grows with height far more than with body fat, so weight above a
// middling size for the height only counts for a quarter. Shares are light estimates for a man
// who is out of shape: sets of 10 to 15 with plenty left in the tank.
const LEVELS = { out: ['Out of shape', 1], some: ['Fairly active', 1.3], fit: ['I lift already', 1.7] };
function firstWeight(e, you) {
  if (!you || !e.part) return e.start;
  const mid = 24 * (you.inches * .0254) ** 2 * 2.2046;                    // lb
  const size = you.lb > mid ? mid + (you.lb - mid) * .25 : you.lb;
  const step = e.step || 5;
  return Math.max(step, Math.floor(size * e.part * LEVELS[you.level][1] / step) * step);
}

// Every picture is a drawing in img/ with the working muscle in red.
const frames = id => (EX[id] ? EX[id].hold : id === 'run' || !STRETCH[id].two) ? ['a'] : ['a', 'b'];
const PICTURES = [...Object.keys(EX), ...Object.keys(STRETCH), 'run'].flatMap(id => frames(id).map(f => `img/${id}-${f}.webp`));

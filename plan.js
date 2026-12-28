// The workout plan. Edit this file to change exercises, sets, reps or rest.
// Pictures live in img/<id>-a.webp (start) and img/<id>-b.webp (finish).
//   kit    what to look for in the gym        sets/reps  the target
//   side   true = reps are per side           hold       seconds, instead of reps
//   start  light first-time weight in lb      step       how much + and - change it
//   part   first-time weight as a share of body size, used once the person fills in height and weight
//   art    true = drawn in art.js instead of img/
//   stack  very wide drawing, stack the pair  each       weight is per dumbbell
const EX = {
  'chest-press':    { name: 'Chest press', kit: 'Machine', sets: 3, reps: 10, start: 40, part: .25, cue: 'Handles level with mid-chest. Shoulder blades pulled back.' },
  'db-bench':       { name: 'Dumbbell bench press', kit: 'Dumbbells and flat bench', sets: 3, reps: 10, start: 15, part: .09, each: true, cue: 'Elbows at about 45 degrees from your sides, not flared.' },
  'pec-fly':        { name: 'Pec fly', kit: 'Machine', sets: 3, reps: 12, start: 30, part: .2, cue: 'Stop where you feel a mild stretch. Don’t let it pull you back.' },
  'cable-fly':      { name: 'Cable fly', kit: 'Cables and bench', sets: 3, reps: 12, start: 10, part: .06, each: true, cue: 'Slight bend in the elbows, like hugging a barrel.' },
  'incline-press':  { name: 'Incline chest press', kit: 'Machine', sets: 3, reps: 10, start: 30, part: .19, cue: 'Keep your back on the pad and your shoulders down.' },
  'db-incline':     { name: 'Incline dumbbell press', kit: 'Dumbbells and incline bench', sets: 3, reps: 10, start: 10, part: .075, each: true, cue: 'Bench at a low incline. Press up over your upper chest.' },
  'ext-rotation':   { name: 'Rotate out', kit: 'Cable, low handle', sets: 2, reps: 15, side: true, start: 5, step: 2.5, rest: 40, cue: 'Elbow stays pinned to your side. Slow and very light.' },
  'int-rotation':   { name: 'Rotate in', kit: 'Cable, low handle', sets: 2, reps: 15, side: true, start: 5, step: 2.5, rest: 40, cue: 'Elbow stays pinned to your side. Pull across your belly.' },
  'cable-crunch':   { name: 'Seated cable crunch', kit: 'Cable with rope', sets: 3, reps: 15, start: 30, part: .18, rest: 45, cue: 'Curl your ribs toward your hips. Don’t pull with your arms.' },
  'crunch':         { name: 'Crunch', kit: 'Mat and bench', sets: 3, reps: 15, rest: 45, stack: true, cue: 'Small lift. Keep your chin off your chest.' },
  'side-plank':     { name: 'Side plank', kit: 'Mat', sets: 2, hold: 20, side: true, rest: 45, cue: 'Hips up, body in one straight line.' },
  'bridge':         { name: 'Bridge', kit: 'Mat', sets: 2, reps: 15, rest: 45, stack: true, cue: 'Push through your heels and squeeze at the top.' },
  'lat-pulldown':   { name: 'Lat pulldown', kit: 'Machine', sets: 3, reps: 10, start: 50, part: .28, cue: 'Pull to your upper chest, never behind your neck.' },
  'close-pulldown': { name: 'Close-grip pulldown', kit: 'Machine, V handle', sets: 3, reps: 10, start: 50, part: .28, cue: 'Drive your elbows down to your ribs.' },
  'cable-row':      { name: 'Seated row', kit: 'Machine', sets: 3, reps: 12, start: 50, part: .28, cue: 'Sit tall. Squeeze your shoulder blades together.' },
  'db-row':         { name: 'One-arm dumbbell row', kit: 'Dumbbell and flat bench', sets: 3, reps: 12, side: true, start: 20, part: .13, cue: 'Flat back. Pull your elbow toward the ceiling.' },
  'straight-arm':   { name: 'Straight-arm pulldown', kit: 'Cable, high bar', sets: 3, reps: 12, start: 20, part: .12, cue: 'Arms stay long. Sweep the bar down to your thighs.' },
  'tbar-row':       { name: 'T-bar row', kit: 'Machine', sets: 3, reps: 10, start: 25, part: .15, cue: 'Flat back, bend at the hips. Pull to your belly.' },
  'rear-delt':      { name: 'Rear shoulder raise', kit: 'Two low cables', sets: 3, reps: 12, start: 5, part: .027, step: 2.5, each: true, rest: 45, cue: 'Lead with your elbows. Stop at shoulder height.' },
  'db-rear-delt':   { name: 'Dumbbell rear raise', kit: 'Dumbbells and incline bench', sets: 3, reps: 12, start: 5, part: .027, step: 2.5, each: true, rest: 45, cue: 'Rest your forehead on the bench. Lift out to the sides.' },
  'back-extension': { name: 'Back extension', kit: 'Back extension bench', sets: 3, reps: 12, rest: 45, cue: 'Rise until your body is straight. Don’t arch past that.' },
  'superman':       { name: 'Superman', kit: 'Mat', sets: 3, reps: 12, rest: 45, stack: true, cue: 'Lift arms and legs a few inches and pause.' },
  'hip-raise':      { name: 'Hip raise', kit: 'Mat', sets: 3, reps: 12, rest: 45, cue: 'Curl your hips off the floor. Lower slowly.' },
  'leg-raise':      { name: 'Leg raise', kit: 'Mat', sets: 3, reps: 10, rest: 45, cue: 'Keep your lower back pressed down. Bend your knees if it lifts.' },
  'shoulder-press': { name: 'Shoulder press', kit: 'Machine', sets: 3, reps: 10, start: 20, part: .13, rest: 75, cue: 'Go light. Lower only as far as feels comfortable.' },
  'db-press':       { name: 'Dumbbell shoulder press', kit: 'Dumbbells and bench', sets: 3, reps: 10, start: 10, part: .06, each: true, rest: 75, cue: 'Elbows slightly in front of you, not straight out.' },
  'lateral-raise':  { name: 'Side raise', kit: 'Dumbbells', sets: 3, reps: 12, start: 5, part: .027, step: 2.5, each: true, cue: 'Stop at shoulder height. Keep your neck relaxed.' },
  'front-raise':    { name: 'Front raise', kit: 'Cable, low handle', sets: 3, reps: 10, side: true, start: 5, part: .027, step: 2.5, cue: 'Lift to shoulder height, no higher.' },
  'bicycle':        { name: 'Bicycle crunch', kit: 'Mat', sets: 3, reps: 10, side: true, rest: 45, stack: true, cue: 'Slow. Bring elbow and opposite knee together.' },
  'decline-crunch': { name: 'Decline crunch', kit: 'Decline bench', sets: 3, reps: 12, rest: 45, cue: 'Curl up, then lower slowly.' },
  'leg-extension':  { name: 'Leg extension', kit: 'Mat', sets: 2, reps: 10, side: true, rest: 30, stack: true, cue: 'Press your lower back into the mat. Reach one leg out long, then switch.' },
};

// Floor work after the machines, every day.
const FLOOR = [['crunch', 'hip-raise'], ['leg-extension', 'leg-raise']];

// Stretches: drawings are in art.js. hold = seconds per side.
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
const GET_SET = 5;        // seconds to get into each stretch, and to switch sides

// Each entry is [exercise, what to swap to when the machine is taken].
const DAYS = {
  chest: { name: 'Chest and core', plan: [
    ['chest-press', 'db-bench'],
    ['pec-fly', 'cable-fly'],
    ['incline-press', 'db-incline'],
    ['ext-rotation', 'db-rear-delt'],
    ['cable-crunch', 'decline-crunch'],
    ['side-plank', 'bridge'],
  ], stretch: ['knee-chest', 'childs-pose', 'hamstring', 'neck-side', 'neck-down', 'quad', 'chest-door'] },
  back: { name: 'Back and core', plan: [
    ['lat-pulldown', 'close-pulldown'],
    ['cable-row', 'db-row'],
    ['straight-arm', 'tbar-row'],
    ['rear-delt', 'db-rear-delt'],
    ['back-extension', 'superman'],
    ['hip-raise', 'bridge'],
  ], stretch: ['twist', 'cat-cow', 'hip-flexor', 'neck-turn', 'neck-side', 'cross-body', 'calf'] },
  shoulders: { name: 'Shoulders and core', plan: [
    ['shoulder-press', 'db-press'],
    ['lateral-raise', 'front-raise'],
    ['rear-delt', 'db-rear-delt'],
    ['ext-rotation', 'db-rear-delt'],
    ['int-rotation', 'front-raise'],
    ['bicycle', 'decline-crunch'],
  ], stretch: ['knee-chest', 'childs-pose', 'hamstring', 'neck-down', 'neck-turn', 'cross-body', 'quad'] },
};
const ORDER = ['chest', 'back', 'shoulders'];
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

// Every picture is a drawing in img/ with the working muscle in red. Ids listed here also have
// a photo of a person doing it, in img/photo/, and get a button to switch between the two.
const PHOTOS = [];
const frames = id => (EX[id] ? EX[id].hold : id === 'run' || !STRETCH[id].two) ? ['a'] : ['a', 'b'];
const PICTURES = [...Object.keys(EX), ...Object.keys(STRETCH), 'run'].flatMap(id => frames(id).flatMap(f =>
  [`img/${id}-${f}.webp`, ...(PHOTOS.includes(id) ? [`img/photo/${id}-${f}.webp`] : [])]));

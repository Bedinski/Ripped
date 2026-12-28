// The workout plan. Edit this file to change exercises, sets, reps or rest.
// Pictures live in img/<id>-a.webp (start) and img/<id>-b.webp (finish).
//   kit    what to look for in the gym        sets/reps  the target
//   side   true = reps are per side           hold       seconds, instead of reps
//   start  light first-time weight in lb      step       how much + and - change it
//   stack  very wide drawing, stack the pair  each       weight is per dumbbell
const EX = {
  'chest-press':    { name: 'Chest press', kit: 'Machine', sets: 3, reps: 10, start: 40, cue: 'Handles level with mid-chest. Shoulder blades pulled back.' },
  'db-bench':       { name: 'Dumbbell bench press', kit: 'Dumbbells and flat bench', sets: 3, reps: 10, start: 15, each: true, cue: 'Elbows at about 45 degrees from your sides, not flared.' },
  'pec-fly':        { name: 'Pec fly', kit: 'Machine', sets: 3, reps: 12, start: 30, cue: 'Stop where you feel a mild stretch. Don’t let it pull you back.' },
  'cable-fly':      { name: 'Cable fly', kit: 'Cables and bench', sets: 3, reps: 12, start: 10, each: true, cue: 'Slight bend in the elbows, like hugging a barrel.' },
  'incline-press':  { name: 'Incline chest press', kit: 'Machine', sets: 3, reps: 10, start: 30, cue: 'Keep your back on the pad and your shoulders down.' },
  'db-incline':     { name: 'Incline dumbbell press', kit: 'Dumbbells and incline bench', sets: 3, reps: 10, start: 10, each: true, cue: 'Bench at a low incline. Press up over your upper chest.' },
  'ext-rotation':   { name: 'Rotate out', kit: 'Cable, low handle', sets: 2, reps: 15, side: true, start: 5, step: 2.5, rest: 40, cue: 'Elbow stays pinned to your side. Slow and very light.' },
  'int-rotation':   { name: 'Rotate in', kit: 'Cable, low handle', sets: 2, reps: 15, side: true, start: 5, step: 2.5, rest: 40, cue: 'Elbow stays pinned to your side. Pull across your belly.' },
  'cable-crunch':   { name: 'Seated cable crunch', kit: 'Cable with rope', sets: 3, reps: 15, start: 30, rest: 45, cue: 'Curl your ribs toward your hips. Don’t pull with your arms.' },
  'crunch':         { name: 'Crunch', kit: 'Mat and bench', sets: 3, reps: 15, rest: 45, stack: true, cue: 'Small lift. Keep your chin off your chest.' },
  'side-plank':     { name: 'Side plank', kit: 'Mat', sets: 2, hold: 20, side: true, rest: 45, cue: 'Hips up, body in one straight line.' },
  'bridge':         { name: 'Bridge', kit: 'Mat', sets: 2, reps: 15, rest: 45, stack: true, cue: 'Push through your heels and squeeze at the top.' },
  'lat-pulldown':   { name: 'Lat pulldown', kit: 'Machine', sets: 3, reps: 10, start: 50, cue: 'Pull to your upper chest, never behind your neck.' },
  'close-pulldown': { name: 'Close-grip pulldown', kit: 'Machine, V handle', sets: 3, reps: 10, start: 50, cue: 'Drive your elbows down to your ribs.' },
  'cable-row':      { name: 'Seated row', kit: 'Machine', sets: 3, reps: 12, start: 50, cue: 'Sit tall. Squeeze your shoulder blades together.' },
  'db-row':         { name: 'One-arm dumbbell row', kit: 'Dumbbell and flat bench', sets: 3, reps: 12, side: true, start: 20, cue: 'Flat back. Pull your elbow toward the ceiling.' },
  'straight-arm':   { name: 'Straight-arm pulldown', kit: 'Cable, high bar', sets: 3, reps: 12, start: 20, cue: 'Arms stay long. Sweep the bar down to your thighs.' },
  'tbar-row':       { name: 'T-bar row', kit: 'Machine', sets: 3, reps: 10, start: 25, cue: 'Flat back, bend at the hips. Pull to your belly.' },
  'rear-delt':      { name: 'Rear shoulder raise', kit: 'Two low cables', sets: 3, reps: 12, start: 5, step: 2.5, each: true, rest: 45, cue: 'Lead with your elbows. Stop at shoulder height.' },
  'db-rear-delt':   { name: 'Dumbbell rear raise', kit: 'Dumbbells and incline bench', sets: 3, reps: 12, start: 5, step: 2.5, each: true, rest: 45, cue: 'Rest your forehead on the bench. Lift out to the sides.' },
  'back-extension': { name: 'Back extension', kit: 'Back extension bench', sets: 3, reps: 12, rest: 45, cue: 'Rise until your body is straight. Don’t arch past that.' },
  'superman':       { name: 'Superman', kit: 'Mat', sets: 3, reps: 12, rest: 45, stack: true, cue: 'Lift arms and legs a few inches and pause.' },
  'hip-raise':      { name: 'Hip raise', kit: 'Mat', sets: 3, reps: 12, rest: 45, cue: 'Curl your hips off the floor. Lower slowly.' },
  'leg-raise':      { name: 'Leg raise', kit: 'Mat', sets: 3, reps: 10, rest: 45, cue: 'Keep your lower back pressed down. Bend your knees if it lifts.' },
  'shoulder-press': { name: 'Shoulder press', kit: 'Machine', sets: 3, reps: 10, start: 20, rest: 75, cue: 'Go light. Lower only as far as feels comfortable.' },
  'db-press':       { name: 'Dumbbell shoulder press', kit: 'Dumbbells and bench', sets: 3, reps: 10, start: 10, each: true, rest: 75, cue: 'Elbows slightly in front of you, not straight out.' },
  'lateral-raise':  { name: 'Side raise', kit: 'Dumbbells', sets: 3, reps: 12, start: 5, step: 2.5, each: true, cue: 'Stop at shoulder height. Keep your neck relaxed.' },
  'front-raise':    { name: 'Front raise', kit: 'Cable, low handle', sets: 3, reps: 10, side: true, start: 5, step: 2.5, cue: 'Lift to shoulder height, no higher.' },
  'bicycle':        { name: 'Bicycle crunch', kit: 'Mat', sets: 3, reps: 10, side: true, rest: 45, stack: true, cue: 'Slow. Bring elbow and opposite knee together.' },
  'decline-crunch': { name: 'Decline crunch', kit: 'Decline bench', sets: 3, reps: 12, rest: 45, cue: 'Curl up, then lower slowly.' },
};

// Each entry is [exercise, what to swap to when the machine is taken].
const DAYS = {
  chest: { name: 'Chest and core', plan: [
    ['chest-press', 'db-bench'],
    ['pec-fly', 'cable-fly'],
    ['incline-press', 'db-incline'],
    ['ext-rotation', 'db-rear-delt'],
    ['cable-crunch', 'crunch'],
    ['side-plank', 'bridge'],
  ] },
  back: { name: 'Back and core', plan: [
    ['lat-pulldown', 'close-pulldown'],
    ['cable-row', 'db-row'],
    ['straight-arm', 'tbar-row'],
    ['rear-delt', 'db-rear-delt'],
    ['back-extension', 'superman'],
    ['hip-raise', 'leg-raise'],
  ] },
  shoulders: { name: 'Shoulders and core', plan: [
    ['shoulder-press', 'db-press'],
    ['lateral-raise', 'front-raise'],
    ['rear-delt', 'db-rear-delt'],
    ['ext-rotation', 'db-rear-delt'],
    ['int-rotation', 'front-raise'],
    ['bicycle', 'decline-crunch'],
  ] },
};
const ORDER = ['chest', 'back', 'shoulders'];
const RUN_MILES = 2;
const REST = 60;          // seconds between sets unless the exercise says otherwise
const BREATHS = 12;       // finishing breaths
const IN = 4, OUT = 6;    // seconds

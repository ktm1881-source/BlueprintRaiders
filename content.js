/* BLUEPRINT RAIDERS: SYSTEMS ARCHITECT — content.js
   Curriculum. Every plate names the codex entry that teaches it (needs).
   Nothing is servable until that entry has been read. */

/* codex block helpers */
const p = v => ({ t: 'p', v });
const h = v => ({ t: 'h', v });
const k = v => ({ t: 'k', v });
const warn = v => ({ t: 'warn', v });
const f = (v, note) => ({ t: 'f', v, note });
const n = (name, cat, pins, note) => ({ t: 'n', name, cat, pins, note });
const g = (title, rows, note) => ({ t: 'g', title, rows, note });
const tb = (cols, rows) => ({ t: 'tb', cols, rows });
const sim = kind => ({ t: 'sim', kind });
const cx = (id, act, title, obj, read, defines) => ({ id, act, title, obj, read, defines: defines || [] });

/* plate helpers — act is derived from the id (p3_07 -> act 3) */
const A = id => parseInt(id.slice(1, id.indexOf('_')), 10);
const mcq = (id, obj, needs, w, stem, opts, ans, why) => ({ id, act: A(id), obj, needs, w, kind: 'mcq', stem, opts, ans, why });
const trc = (id, obj, needs, w, stem, graph, opts, ans, why) => ({ id, act: A(id), obj, needs, w, kind: 'trace', stem, graph, opts, ans, why });
const ord = (id, obj, needs, w, stem, steps, sol, why) => ({ id, act: A(id), obj, needs, w, kind: 'order', stem, steps, sol, why });
const mat = (id, obj, needs, w, stem, left, right, sol, why) => ({ id, act: A(id), obj, needs, w, kind: 'match', stem, left, right, sol, why });
const dia = (id, obj, needs, w, stem, dials, why) => ({ id, act: A(id), obj, needs, w, kind: 'dial', stem, dials, why });
const bug = (id, obj, needs, w, stem, lines, ans, why) => ({ id, act: A(id), obj, needs, w, kind: 'bug', stem, lines, ans, why });
const cal = (id, obj, needs, w, stem, ans, tol, unit, work, why) => ({ id, act: A(id), obj, needs, w, kind: 'calc', stem, ans, tol, unit, work, why });

export const ACTS = [
  {
    num: 1, id: 'act1', title: 'Calibrating the Raider Chassis',
    zone: 'Sector 01 \u2014 Ashfall Yard', skill: 'scav', skill2: 'gun',
    brief: 'Your frame walks like a filing cabinet and the camera is welded to its skull. Fix the kinematics before anything shoots back.',
    objectives: [
      { id: 'o1_space', name: 'Coordinate space & vectors' },
      { id: 'o1_interp', name: 'Frame-rate independent interpolation' },
      { id: 'o1_arm', name: 'Spring arm & camera lag' },
      { id: 'o1_input', name: 'Movement input & ADS field of view' }
    ]
  },
  {
    num: 2, id: 'act2', title: 'The Ranged Combat Engine',
    zone: 'Sector 02 \u2014 Rusted Rail Yard', skill: 'gun', skill2: 'tech',
    brief: 'The frame has a rifle and no fire discipline. Build a weapon manager that obeys the 0.6 second tick.',
    objectives: [
      { id: 'o2_tick', name: 'Tick cycles & timer handles' },
      { id: 'o2_trace', name: 'Hitscan vs projectile' },
      { id: 'o2_ball', name: 'Drop & lead ballistics' },
      { id: 'o2_dmg', name: 'Structs, shields & damage routing' }
    ]
  },
  {
    num: 3, id: 'act3', title: "The Scavenger's Loadout",
    zone: 'Sector 03 \u2014 Collapsed Freight Depot', skill: 'scav', skill2: 'tech',
    brief: 'Loot means nothing without somewhere to put it. Build the 28-slot pack, the item tables, and the experience curve.',
    objectives: [
      { id: 'o3_struct', name: 'Structs & data tables' },
      { id: 'o3_slots', name: 'Zero-indexed slot arrays' },
      { id: 'o3_weight', name: 'Encumbrance math' },
      { id: 'o3_xp', name: 'Non-linear XP curves' }
    ]
  },
  {
    num: 4, id: 'act4', title: 'Zone Infiltration & Retrieval',
    zone: 'Sector 04 \u2014 Vaulted Substation', skill: 'tech', skill2: 'scav',
    brief: 'Every lootable in the zone must answer the same question without you casting to all of them. Interfaces, state machines, extraction gates.',
    objectives: [
      { id: 'o4_iface', name: 'Blueprint interfaces & polymorphism' },
      { id: 'o4_enum', name: 'Enum state machines' },
      { id: 'o4_overlap', name: 'Overlap events & triggers' },
      { id: 'o4_gate', name: 'Extraction gate timers' }
    ]
  },
  {
    num: 5, id: 'act5', title: 'Sentry Patrols & ARC Swarms',
    zone: 'Sector 05 \u2014 Drone Hatchery', skill: 'gun', skill2: 'tech',
    brief: 'The machines have started coordinating. Give them a brain worth beating, then build the turret that leads its shots.',
    objectives: [
      { id: 'o5_bt', name: 'Behavior trees & blackboard' },
      { id: 'o5_perc', name: 'AI perception & stimuli' },
      { id: 'o5_eqs', name: 'Environment queries & flanking' },
      { id: 'o5_turret', name: 'Turret lead & threat scaling' }
    ]
  },
  {
    num: 6, id: 'act6', title: 'The Black Market Stash',
    zone: 'Sector 06 \u2014 Undermarket Concourse', skill: 'tech', skill2: 'scav',
    brief: 'Extracted loot has to land somewhere, get counted, and get sold. Stash arrays, tabbed widgets, reputation pricing.',
    objectives: [
      { id: 'o6_bank', name: 'Stash transfer & stack caps' },
      { id: 'o6_widget', name: 'Widget switchers & HUD' },
      { id: 'o6_price', name: 'Reputation price formulas' },
      { id: 'o6_dialog', name: 'Struct-driven dialogue' }
    ]
  },
  {
    num: 7, id: 'act7', title: 'Operation Gold Master',
    zone: 'Sector 07 \u2014 The Open Wastes', skill: 'tech', skill2: 'gun',
    brief: 'One map, sixty-four square kilometres, one frame budget. Save it, stream it, and throttle everything you cannot see.',
    objectives: [
      { id: 'o7_save', name: 'SaveGame serialization' },
      { id: 'o7_wp', name: 'World partition & data layers' },
      { id: 'o7_input', name: 'Enhanced input contexts' },
      { id: 'o7_perf', name: 'Tick throttling & frame budget' }
    ]
  }
];

const CODEX_PARTS = [];
const PLATE_PARTS = [];
const BOSS_PARTS = [];

/* ============================ ACT 1 ============================ */
CODEX_PARTS.push([
  cx('c1_space', 1, 'Space, Vectors and Units', 'o1_space', [
    p('Start here even if you have never programmed. A Blueprint is a flowchart the engine executes. Boxes are nodes. The white line running left to right between them is the execution wire: it decides what happens next. The coloured lines are data wires: they carry values into a node.'),
    h('The world is measured in centimetres'),
    p('One Unreal unit (uu) is one centimetre. Your raider frame is about 180 uu tall. A three metre gap is 300 uu. Every distance you type into a node is centimetres unless the pin says otherwise.'),
    h('A vector is three numbers'),
    p('A Vector holds X, Y and Z. It can mean a position (where something is) or a direction (which way something points). Same three numbers, different job, and the node you plug it into decides which meaning applies.'),
    tb(['Axis', 'Meaning in Unreal'], [['+X', 'Forward'], ['+Y', 'Right'], ['+Z', 'Up']]),
    h('World space vs local space'),
    p('World space is the map\u2019s own grid. The origin never moves. Local space is measured from an actor\u2019s own pivot, so it rotates when the actor rotates. Your frame\u2019s "forward" is a local idea; the wasteland\u2019s "north" is a world idea.'),
    n('Get Actor Forward Vector', 'pure', [['Target', 'Actor', 'in'], ['Return Value', 'Vector', 'out']], 'Takes the actor\u2019s local +X axis and hands it back to you already converted into world space. Length is always 1.'),
    n('Add Actor Local Offset', 'exec', [['Delta Location', 'Vector', 'in'], ['Sweep', 'Boolean', 'in'], ['Teleport', 'Boolean', 'in']], 'Moves along the actor\u2019s own axes. Feed (10,0,0) and it steps 10 cm forward no matter which way it faces.'),
    warn('Add Movement Input expects a WORLD direction, not a local one. That is the single most common wiring error in a third-person setup, and Act 1 will make you fix it twice.'),
    k('Unit vector = direction only, length 1. Multiply it by a distance to turn it into an offset.'),
    sim('vector')
  ], ['unreal unit', 'uu', 'vector', 'world space', 'local space', 'execution wire', 'node']),

  cx('c1_interp', 1, 'Delta Time and Interpolation', 'o1_interp', [
    p('Event Tick fires once per rendered frame. Frames are not evenly spaced: a phone might deliver 30 a second, a desktop 144, and a bad moment 9. If you add a fixed amount every tick, your frame moves at a speed that depends on the player\u2019s hardware. That is the bug this entry exists to kill.'),
    h('Delta Seconds'),
    p('Event Tick hands you Delta Seconds: how long the previous frame took, in seconds. At 60 fps that is about 0.0167. Multiply any per-second rate by Delta Seconds and you get the correct amount for this one frame.'),
    f('thisFrame = ratePerSecond \u00d7 DeltaSeconds', 'Move 600 uu per second: at 60 fps each tick moves 600 \u00d7 0.0167 = 10 uu.'),
    h('The interp family'),
    p('Interpolation means easing a value toward a target instead of snapping to it. Unreal ships three nodes with identical shapes: FInterp To for a single float, VInterp To for a vector, RInterp To for a rotator. All four input pins are the same.'),
    n('FInterp To', 'pure', [['Current', 'Float', 'in'], ['Target', 'Float', 'in'], ['Delta Time', 'Float', 'in'], ['Interp Speed', 'Float', 'in'], ['Return Value', 'Float', 'out']], 'Returns the value one frame closer to Target. Feed the result back into the variable you read Current from.'),
    f('Return = Current + (Target \u2212 Current) \u00d7 clamp(DeltaTime \u00d7 InterpSpeed, 0, 1)', 'Interp Speed is roughly "how many times per second it closes the remaining gap". Speed 10 settles in about a tenth of a second.'),
    warn('Interp Speed of 0 or less is a special case: the node returns Target immediately. It does not freeze the value, it snaps it.'),
    g('Smooth field of view for aiming', [
      ['event', 'Event Tick', 'Delta Seconds'],
      ['pure', 'Select (Aiming ? 45 : 90)', '\u2192 Target'],
      ['pure', 'FInterp To', 'Current: Camera FOV \u2022 Speed: 12'],
      ['fn', 'Set Field Of View', 'Camera Component']
    ], 'Read the current value, ease it, write it back. Every smoothing graph in this game has this shape.'),
    k('Never add a raw constant on Tick. Multiply by Delta Seconds, or hand the job to an interp node.'),
    sim('interp')
  ], ['Event Tick', 'Delta Seconds', 'interpolation', 'Interp Speed', 'FInterp To', 'clamp']),

  cx('c1_arm', 1, 'The Spring Arm', 'o1_arm', [
    p('A third-person camera is not parented straight to the character. It sits on the end of a Spring Arm Component: a boom that holds the camera at a distance, pulls it in when a wall gets in the way, and can lag behind the frame for weight.'),
    tb(['Property', 'What it does', 'Tactical value'], [
      ['Target Arm Length', 'Boom length in uu', '250\u2013350 over the shoulder'],
      ['Socket Offset', 'Offset at the camera end, in boom space', 'Y 60, Z 40 shifts the shot right'],
      ['Target Offset', 'Offset at the character end, in world space', 'Z 40 raises the pivot to the chest'],
      ['Enable Camera Lag', 'Position lag on/off', 'On for weight'],
      ['Camera Lag Speed', 'How fast lag catches up', '10\u201318, lower feels drunk'],
      ['Do Collision Test', 'Pull in through geometry', 'On, or the camera clips walls'],
      ['Use Pawn Control Rotation', 'Boom follows look input', 'On for the ARM, off for the CAMERA']
    ]),
    warn('Enable Camera Lag on and Do Collision Test on will fight each other near walls: the lagged camera solves collision from a stale position and jitters. Lower the lag speed or shorten the boom.'),
    h('Who rotates?'),
    p('The controller holds the player\u2019s look rotation. Use Pawn Control Rotation on the spring arm makes the boom read that rotation, so the camera orbits while the mesh stays put. On a Character, Use Controller Rotation Yaw (on the pawn) turns the body with the camera \u2014 that is aim mode. Orient Rotation to Movement (on the movement component) turns the body toward where it is running \u2014 that is exploration mode. Tactical shooters flip between the two.'),
    g('Component hierarchy', [
      ['flow', 'Capsule Component', 'root, collision'],
      ['flow', '\u2514 Skeletal Mesh', 'the raider frame'],
      ['flow', '\u2514 Spring Arm', 'Use Pawn Control Rotation \u2713'],
      ['flow', '   \u2514 Camera', 'Use Pawn Control Rotation \u2717']
    ], 'Ticking the box on both makes the camera rotation apply twice and doubles your look speed.'),
    k('Arm length is centimetres. Lag speed is a rate, not a duration. Collision test is not optional in a corridor.')
  ], ['Spring Arm', 'Target Arm Length', 'Camera Lag Speed', 'Use Pawn Control Rotation', 'Orient Rotation to Movement']),

  cx('c1_input', 1, 'Movement Input and the ADS Zoom', 'o1_input', [
    p('You do not move a Character by setting its location. You feed it intent. Add Movement Input accumulates a direction and a scale each frame; the Character Movement Component then applies acceleration, friction, gravity and collision for you.'),
    n('Add Movement Input', 'exec', [['Target', 'Pawn', 'in'], ['World Direction', 'Vector', 'in'], ['Scale Value', 'Float', 'in'], ['Force', 'Boolean', 'in']], 'World Direction should be a unit vector in WORLD space. Scale Value is the axis value from input, normally \u22121 to 1.'),
    h('Getting a world direction from the camera'),
    p('The player expects W to mean "away from the camera", not "along the model\u2019s nose". So you read the control rotation, throw away pitch and roll, rebuild a flat rotator, and take its forward vector. Keeping pitch would send you into the sky when you look up.'),
    g('Forward input', [
      ['event', 'Enhanced Input Action IA_Move', 'Action Value (Vector2D)'],
      ['pure', 'Get Control Rotation', '\u2192 Break Rotator'],
      ['pure', 'Make Rotator', 'Pitch 0 \u2022 Roll 0 \u2022 Yaw from break'],
      ['pure', 'Get Forward Vector', 'world unit vector'],
      ['fn', 'Add Movement Input', 'World Direction \u2022 Scale = Y axis value']
    ], 'Swap Get Forward Vector for Get Right Vector and feed the X axis value to get strafing.'),
    h('Aiming down sights'),
    p('Aiming down sights (ADS) is a field of view change. A narrower FOV magnifies. The relationship is not linear, but for gameplay a good enough rule is dividing the hip FOV by the optic magnification.'),
    f('FOV_aim \u2248 FOV_hip \u00f7 magnification', '90\u00b0 hip through a 2\u00d7 optic gives 45\u00b0. Ease between the two with FInterp To or the swap looks like a teleport.'),
    warn('Do not also shrink mouse sensitivity to zero when zoomed. Scale sensitivity by the FOV ratio or aiming feels broken at high magnification.'),
    k('Intent in, physics out. Feed world directions, never local ones, into Add Movement Input.')
  ], ['Add Movement Input', 'Character Movement Component', 'control rotation', 'field of view', 'ADS'])
]);

PLATE_PARTS.push([
  mcq('p1_01', 'o1_space', 'c1_space', 1,
    'A supply crate sits three metres in front of your frame. Expressed the way Unreal measures the world, how far away is it?',
    ['300 units, since one unit is a centimetre', '3 units, because one unit is one metre', '30 units, because one unit is a decimetre', '3000 units, because a unit is a millimetre'], 0,
    'Unreal\u2019s default unit is the centimetre. 3 m = 300 cm = 300 uu. Getting this wrong is how you end up with a rifle that reaches 40 cm.'),

  mcq('p1_02', 'o1_space', 'c1_space', 2,
    'Your frame has yawed 90\u00b0 to the left. You need a vector pointing where the frame is currently facing.',
    ['Get Actor Forward Vector, returning local +X in world space', 'A literal Vector (1,0,0), since world +X is always forward', 'Get Actor Location, because a position already encodes heading', 'Get Actor Scale multiplied by the world up vector'], 0,
    'Facing is a local idea. Get Actor Forward Vector takes the actor\u2019s own +X axis and expresses it in world space, so it rotates with the frame. A literal (1,0,0) is stuck pointing at world north forever.'),

  ord('p1_03', 'o1_input', 'c1_input', 2,
    'Wire forward movement so that "forward" means away from the camera, not along the mesh\u2019s nose.',
    ['Get Control Rotation', 'Break Rotator and keep Yaw', 'Make Rotator with Pitch 0 and Roll 0', 'Get Forward Vector', 'Add Movement Input'],
    [0, 1, 2, 3, 4],
    'Read where the player is looking, flatten it so looking up cannot launch you skyward, convert that flat rotation into a world direction, then feed intent to the movement component.'),

  mcq('p1_04', 'o1_interp', 'c1_interp', 2,
    'Why does almost every value you change on Event Tick get multiplied by Delta Seconds first?',
    ['Frames arrive unevenly, so a per-frame amount must be scaled by elapsed time', 'Delta Seconds converts centimetres into metres before the engine applies the value', 'Tick only fires on frames where Delta Seconds has been supplied by the controller', 'It clamps the value so an actor can never leave the currently loaded level'], 0,
    'A constant per frame is a speed measured in "per frame", which changes meaning on every device. Multiplying a per-second rate by Delta Seconds converts it into the correct slice for this frame.'),

  cal('p1_05', 'o1_interp', 'c1_interp', 2,
    'FInterp To receives Current 40, Target 90, Delta Time 0.02 and Interp Speed 5. What float comes out of Return Value?',
    45, 0.25, 'FOV',
    'alpha = 0.02 \u00d7 5 = 0.10  \u2192  40 + (90 \u2212 40) \u00d7 0.10 = 45',
    'The node closes ten percent of the remaining gap this frame. It never overshoots because alpha is clamped to 1.'),

  dia('p1_06', 'o1_arm', 'c1_arm', 2,
    'Set up the boom to spec: camera three metres behind the frame, lag that settles in roughly a tenth of a second, and an aim FOV for a 2\u00d7 optic on a 90\u00b0 hip view.',
    [{ label: 'Target Arm Length', unit: 'uu', min: 50, max: 600, step: 25, target: 300, tol: 0 },
     { label: 'Camera Lag Speed', unit: '', min: 0, max: 25, step: 1, target: 10, tol: 1 },
     { label: 'Aim Field Of View', unit: '\u00b0', min: 30, max: 110, step: 5, target: 45, tol: 0 }],
    'Three metres is 300 uu. Lag speed is roughly the inverse of settle time, so 10 gives about 0.1 s. FOV_aim = 90 \u00f7 2 = 45\u00b0.'),

  bug('p1_07', 'o1_interp', 'c1_interp', 3,
    'This graph makes the frame crawl on a phone and rocket on a gaming rig. Tap the node that causes it.',
    ['Event Tick  \u2014 Delta Seconds out', 'Get Actor Location \u2192 Break Vector', 'Add 5.0 to the X component', 'Make Vector \u2192 Set Actor Location'], 2,
    'Adding a flat 5 uu every frame means speed depends on frame rate: 300 uu/s at 60 fps, 720 uu/s at 144. Multiply the per-second rate by Delta Seconds instead.'),

  mat('p1_08', 'o1_interp', 'c1_interp', 2,
    'Match each node to the job it does.',
    ['FInterp To', 'VInterp To', 'RInterp To', 'Set Field Of View'],
    ['Eases one float, such as a field of view', 'Eases a position or direction in 3D', 'Eases a rotation without axis flipping', 'Writes a float onto the camera at once'],
    [0, 1, 2, 3],
    'The three interp nodes share identical pins and differ only in the type they carry. Set Field Of View does no easing at all \u2014 it is the write step at the end of the chain.'),

  trc('p1_09', 'o1_interp', 'c1_interp', 2,
    'Trace this graph. A designer has left Interp Speed at 0. What does Return Value contain?',
    ['Current  = 12.0', 'Target   = 90.0', 'Delta Time = 0.016', 'Interp Speed = 0.0', 'FInterp To \u2192 Return Value = ?'],
    ['Target immediately, snapping in a single frame', 'Current unchanged, so the value never moves', 'The midpoint between Current and Target', 'Zero, because the multiply collapses to nothing'], 0,
    'Interp Speed \u2264 0 is a documented special case: the node returns Target. Designers who expect "0 = frozen" ship instant camera snaps by accident.'),

  mcq('p1_10', 'o1_arm', 'c1_arm', 2,
    'Where does Use Pawn Control Rotation belong in a third-person tactical setup?',
    ['On the spring arm, so the boom orbits while the mesh stays put', 'On the camera, so the mesh yaws with every look movement', 'On the capsule, so the frame spins in place while idle', 'On the movement component, which then replaces the boom'], 0,
    'Enable it on the arm only. Enabling it on the camera as well applies the control rotation twice and doubles your effective look speed.')
]);

BOSS_PARTS.push({
  id: 'b1', act: 1, title: 'Contract: Cold Start',
  intro: 'Shed-09 has one frame left with working legs and a client waiting. No codex pulls, ninety seconds a stage, two misses ends the contract.',
  seconds: 90,
  stages: [
    ord('b1_1', 'o1_arm', 'c1_arm', 3,
      'Assemble the third-person rig from an empty Character blueprint.',
      ['Add Spring Arm Component to the capsule', 'Set Target Arm Length and Socket Offset', 'Enable Use Pawn Control Rotation on the arm', 'Attach the Camera to the arm socket', 'Leave Use Pawn Control Rotation off on the camera'],
      [0, 1, 2, 3, 4],
      'Boom first, then its properties, then ownership of the look rotation, then the camera on the end of it \u2014 with its own control rotation flag left alone.'),
    cal('b1_2', 'o1_interp', 'c1_interp', 3,
      'FInterp To runs twice with Delta Time 0.05 and Interp Speed 4. Current starts at 0, Target is 100 and the result is fed back in. What is the value after the second frame?',
      36, 0.6, 'units',
      'alpha = 0.05 \u00d7 4 = 0.20  \u2192  frame 1: 0 + 100\u00d70.2 = 20  \u2192  frame 2: 20 + 80\u00d70.2 = 36',
      'Interpolation is exponential, not linear. Each frame closes the same fraction of a shrinking gap, so the second step is smaller than the first.'),
    bug('b1_3', 'o1_arm', 'c1_arm', 3,
      'The camera clips through walls in the substation corridor. Tap the setting responsible.',
      ['Target Arm Length = 300', 'Enable Camera Lag = true', 'Do Collision Test = false', 'Socket Offset Y = 60'], 2,
      'Do Collision Test is what pulls the boom in when geometry blocks the line from pivot to camera. Off means the camera happily sits inside concrete.'),
    mcq('b1_4', 'o1_input', 'c1_input', 3,
      'A junior wires Get Actor Forward Vector straight into Add Movement Input. What does the player feel?',
      ['Movement follows the mesh, so the frame can never turn away from its heading', 'Movement inverts, so pressing forward walks the frame backwards instead', 'Movement stops entirely, since the pin rejects a local space vector', 'Movement doubles in speed, because the direction is applied twice'], 0,
      'The pin accepts the vector without complaint \u2014 it is a valid world-space vector, just the wrong one. Input becomes relative to the body instead of the camera, so the frame steers like a tank.')
  ]
});

/* ============================ ACT 2 ============================ */
CODEX_PARTS.push([
  cx('c2_tick', 2, 'Ticks, Timers and Fire Discipline', 'o2_tick', [
    p('A weapon that fires on Event Tick fires as fast as the machine renders. That is a cheat on a fast device and a nerf on a slow one. Every repeating game action gets a clock of its own.'),
    h('Two clocks'),
    tb(['Clock', 'Driven by', 'Use it for'], [
      ['Event Tick', 'Every rendered frame', 'Smoothing, cameras, interpolation'],
      ['Timer', 'World time, in seconds', 'Fire rate, reloads, spawn waves'],
      ['Server tick', 'Fixed simulation step', 'Anything that must match between machines']
    ]),
    p('Shed-09 runs its combat simulation on a fixed 0.6 second cycle, the same cadence old-school skilling games use. Every weapon speed in this game is a whole number of those cycles, so a 4-cycle rifle is 2.4 seconds between shots, whatever the frame rate is doing.'),
    f('cycleSeconds = ticks \u00d7 0.6          roundsPerMinute = 60 \u00f7 secondsPerShot', 'A 600 RPM carbine needs a 0.1 s timer. A 4-tick rifle is 2.4 s, which is 25 RPM.'),
    n('Set Timer by Event', 'exec', [['Event', 'Delegate', 'in'], ['Time', 'Float', 'in'], ['Looping', 'Boolean', 'in'], ['Initial Start Delay', 'Float', 'in'], ['Return Value', 'Timer Handle', 'out']], 'Store the returned handle in a variable or you can never cancel it.'),
    n('Clear and Invalidate Timer by Handle', 'exec', [['Handle', 'Timer Handle', 'in']], 'Call this on reload, on death, and on unequip. Orphaned looping timers keep firing a weapon that is no longer in your hands.'),
    warn('Delay is not a timer. It is a latent node: it cannot be used inside a Function, and re-entering it while it is already counting is ignored unless you use Retriggerable Delay.'),
    g('A gated fire cycle', [
      ['event', 'Input Action IA_Fire', 'Triggered'],
      ['flow', 'Branch: Can Fire?', 'False \u2192 do nothing'],
      ['fn', 'Fire Weapon', 'trace, damage, effects'],
      ['fn', 'Set Can Fire = false', ''],
      ['fn', 'Set Timer by Event', 'Time = cycleSeconds \u2022 Looping false \u2192 Set Can Fire = true']
    ], 'The boolean is the lock, the timer is the key. This shape works for firing, dodging, and harvesting alike.'),
    k('Tick for looks. Timers for rules.'),
    sim('tick')
  ], ['timer', 'Timer Handle', 'server tick', 'latent', 'Delay', 'RPM']),

  cx('c2_trace', 2, 'Hitscan vs Projectile', 'o2_trace', [
    p('There are two ways to ask "did I hit something". A trace is a maths query against the world that answers this instant. A projectile is an actor that physically travels and reports its own overlap later.'),
    n('Line Trace By Channel', 'exec', [['Start', 'Vector', 'in'], ['End', 'Vector', 'in'], ['Trace Channel', 'Enum', 'in'], ['Trace Complex', 'Boolean', 'in'], ['Actors to Ignore', 'Array', 'in'], ['Out Hit', 'Hit Result', 'out'], ['Return Value', 'Boolean', 'out']], 'Return Value is true only for a BLOCKING hit. Out Hit is filled either way, so always test Return Value first.'),
    h('Reading a Hit Result'),
    p('Break Hit Result to get at the parts. The pins you will use constantly are Blocking Hit, Location, Impact Point, Impact Normal, Hit Actor, Hit Component and Bone Name. Impact Normal is what you rotate a bullet decal to. Bone Name is what turns a hit into a headshot multiplier.'),
    tb(['', 'Hitscan trace', 'Projectile actor'], [
      ['Arrives', 'Instantly', 'After travel time'],
      ['Cost', 'One query', 'A ticking actor per bullet'],
      ['Needs lead', 'No', 'Yes'],
      ['Drops', 'No', 'Yes, if gravity scale > 0'],
      ['Good for', 'Lasers, pistols, SMGs', 'Rockets, grenades, sniper ballistics']
    ]),
    n('Projectile Movement Component', 'flow', [['Initial Speed', 'Float', 'in'], ['Max Speed', 'Float', 'in'], ['Projectile Gravity Scale', 'Float', 'in'], ['Rotation Follows Velocity', 'Boolean', 'in']], 'Speeds are uu per second. 20000 is a plausible rifle. Gravity Scale 0 makes a straight laser bolt.'),
    warn('Trace Complex costs far more than the default. It queries the render mesh triangle by triangle instead of the simple collision shape. Reserve it for precision hit zones, never for a shotgun spread of twelve traces per shot.'),
    k('Start the trace at the muzzle socket, end at muzzle + forward \u00d7 range, and always add yourself to Actors to Ignore.')
  ], ['trace', 'hitscan', 'Hit Result', 'Impact Normal', 'projectile', 'Trace Complex']),

  cx('c2_ball', 2, 'Drop, Lead and Recoil', 'o2_ball', [
    p('A travelling bullet has two problems: the world pulls it down, and the target does not wait for it. Both are solved with one number \u2014 time of flight.'),
    f('t = distance \u00f7 muzzleSpeed', 'The most important line in this entry. Every other ballistic value falls out of t.'),
    f('drop = \u00bd \u00d7 g \u00d7 t\u00b2        with g = 980 uu/s\u00b2', 'Unreal\u2019s default world gravity is \u2212980 uu/s\u00b2, which is 9.8 m/s\u00b2 in centimetres.'),
    f('lead = targetVelocity \u00d7 t', 'Aim at where the target will be. Multiply the target\u2019s velocity vector by t and add it to their location.'),
    p('Worked example. A target is 6000 uu away moving sideways at 400 uu/s. Muzzle speed is 24000 uu/s. Time of flight is 6000 \u00f7 24000 = 0.25 s. Lead is 400 \u00d7 0.25 = 100 uu to the side, and drop is 0.5 \u00d7 980 \u00d7 0.0625 = 30.6 uu of holdover.'),
    h('Recoil that a player can learn'),
    p('Random recoil is unlearnable and feels unfair. Real weapon feel comes from a fixed pattern with a small random jitter on top. Store the pattern as an array of 2D offsets indexed by shot number, apply it with Add Controller Pitch/Yaw Input, and interpolate the camera back toward the original aim point when the trigger releases.'),
    g('Per-shot recoil', [
      ['fn', 'Get Pattern[ShotIndex % Length]', 'Vector2D offset'],
      ['pure', 'Random Float in Range', '\u00b1 jitter'],
      ['fn', 'Add Controller Pitch Input', 'negative = up'],
      ['fn', 'Add Controller Yaw Input', ''],
      ['fn', 'Increment ShotIndex', 'reset on trigger release']
    ], 'Recoil recovery is an RInterp To back toward the pre-fire control rotation.'),
    warn('Add Controller Pitch Input takes a negative value to look UP. Sign errors here produce a weapon that fires into the floor.'),
    k('Compute t first. Drop and lead are both just t doing its job.'),
    sim('ballistics')
  ], ['muzzle speed', 'time of flight', 'drop', 'lead', 'recoil pattern']),

  cx('c2_dmg', 2, 'Structs, Shields and Damage Routing', 'o2_dmg', [
    p('A struct is a labelled bundle of values that travels down one wire. Instead of six float pins for a hit, you pass one S_DamageEvent that carries Amount, Damage Type, Armour Penetration, Instigator and Hit Bone.'),
    h('Make and Break'),
    p('Every struct gives you two nodes automatically. Make S_DamageEvent builds one from loose pins; Break S_DamageEvent splits one back into its parts. You can also right-click a struct pin and choose Split Struct Pin to expose the members inline.'),
    n('Make Struct / Break Struct', 'pure', [['(members)', 'varies', 'in/out']], 'Adding a member to the struct later adds a pin to every Make and Break node. That is the price of the tidy wire.'),
    h('The mitigation chain'),
    p('Order matters. Shields absorb before armour reduces, and only what is left touches health. Doing it in the wrong order makes armour protect the shield, which doubles a raider\u2019s effective survivability by accident.'),
    f('afterShield = max(0, raw \u2212 shield)\nreduced = afterShield \u00d7 (1 \u2212 armour \u00f7 (armour + 100))\nhealth \u2212= reduced', 'The armour curve never reaches 100% mitigation: 100 armour halves damage, 300 armour cuts it to a quarter.'),
    g('Routing an incoming hit', [
      ['event', 'Event AnyDamage', 'Damage \u2022 Damage Type \u2022 Instigator'],
      ['pure', 'Break S_Defence', 'Shield \u2022 Armour'],
      ['fn', 'Subtract from Shield first', 'clamp at 0'],
      ['pure', 'Apply armour curve', 'to the remainder'],
      ['flow', 'Branch: Health \u2264 0', 'True \u2192 Handle Death']
    ], 'Apply Damage on the attacker fires Event AnyDamage on the victim. The victim owns the maths, never the shooter.'),
    warn('Damage numbers computed on the attacker are the classic multiplayer exploit. Send the raw event, let the receiver apply its own defence values.'),
    k('Shield, then armour, then health. Clamp at every step.')
  ], ['struct', 'Make Struct', 'Break Struct', 'Apply Damage', 'Event AnyDamage', 'mitigation'])
]);

PLATE_PARTS.push([
  mcq('p2_01', 'o2_tick', 'c2_tick', 2,
    'Why is a weapon fire rate driven by a timer instead of counting up a float on Event Tick?',
    ['A timer measures world seconds, so the rate is identical on every device', 'A timer runs on a separate thread, leaving the game thread free to draw', 'Event Tick cannot read variables that live on the weapon actor', 'Event Tick is disabled by default on any actor holding a weapon'], 0,
    'You can build a correct accumulator on Tick, but a timer says what it means, cancels cleanly with its handle, and cannot drift if a frame is dropped.'),

  cal('p2_02', 'o2_tick', 'c2_tick', 1,
    'A designated marksman rifle is specified at 4 combat cycles per shot, and Shed-09 runs a 0.6 second cycle. How many seconds pass between shots?',
    2.4, 0.01, 's',
    'cycleSeconds = 4 \u00d7 0.6 = 2.4',
    'Fixed cycles are how skilling games keep every weapon comparable. A 4-tick weapon is 2.4 s, or 25 rounds per minute.'),

  ord('p2_03', 'o2_tick', 'c2_tick', 2,
    'Order the fire cycle so the weapon cannot be spammed by a fast trigger finger.',
    ['Branch on Can Fire', 'Set Can Fire to false', 'Trace and apply damage', 'Set Timer by Event for the cycle time', 'Timer fires and sets Can Fire to true'],
    [0, 1, 2, 3, 4],
    'Close the gate before doing the work. If you set the flag after the trace, a fast input can slip a second shot through in the same frame.'),

  mcq('p2_04', 'o2_trace', 'c2_trace', 2,
    'A sniper rifle needs visible travel time, drop, and a tracer the target can see coming. Which implementation fits?',
    ['A projectile actor with gravity scale above zero and a high initial speed', 'A line trace by channel with trace complex enabled for accuracy', 'A line trace fired once per frame from the camera until it connects', 'A sphere overlap at the muzzle refreshed on every combat cycle'], 0,
    'Travel time and drop are things only a moving actor can have. A trace answers instantly and cannot arc, no matter how you configure it.'),

  cal('p2_05', 'o2_ball', 'c2_ball', 3,
    'You fire at a target 8000 uu away. Muzzle speed is 20000 uu/s and gravity is 980 uu/s\u00b2. How many uu does the round drop before it arrives?',
    78.4, 0.6, 'uu',
    't = 8000 \u00f7 20000 = 0.4 s  \u2192  drop = 0.5 \u00d7 980 \u00d7 0.4\u00b2 = 78.4 uu',
    'Drop grows with the square of flight time, so doubling the range quadruples the holdover. That is why long shots need a ranged scope reticle rather than a fixed dot.'),

  cal('p2_06', 'o2_ball', 'c2_ball', 3,
    'An ARC drone crosses at 600 uu/s, 9000 uu out. Your projectile leaves the barrel at 18000 uu/s. How far ahead of the drone do you aim?',
    300, 2, 'uu',
    't = 9000 \u00f7 18000 = 0.5 s  \u2192  lead = 600 \u00d7 0.5 = 300 uu',
    'Lead is the target\u2019s velocity vector scaled by time of flight. A turret does exactly this every time it recalculates its aim point.'),

  dia('p2_07', 'o2_tick', 'c2_tick', 2,
    'Configure the carbine: 600 rounds per minute, a bolt that travels rather than hitting instantly, and full world gravity on the round.',
    [{ label: 'Timer Time', unit: 's', min: 0.05, max: 1, step: 0.05, target: 0.1, tol: 0 },
     { label: 'Initial Speed', unit: 'uu/s', min: 2000, max: 40000, step: 1000, target: 20000, tol: 2000 },
     { label: 'Projectile Gravity Scale', unit: '\u00d7', min: 0, max: 3, step: 0.25, target: 1, tol: 0 }],
    '600 RPM is 60 \u00f7 600 = 0.1 s per round. Gravity scale 1 is normal world gravity; 0 would make it a straight laser.'),

  bug('p2_08', 'o2_trace', 'c2_trace', 3,
    'Every shot registers a hit on the shooter and deals zero damage to anything else. Tap the line at fault.',
    ['Get Socket Location (Muzzle_01) \u2192 Start', 'Forward Vector \u00d7 20000 + Start \u2192 End', 'Line Trace By Channel \u2014 Actors to Ignore: empty', 'Break Hit Result \u2192 Apply Damage to Hit Actor'], 2,
    'The muzzle socket sits inside the frame\u2019s own collision. With nothing in Actors to Ignore the very first blocking hit is you, and the trace stops there.'),

  trc('p2_09', 'o2_dmg', 'c2_dmg', 3,
    'Trace the mitigation chain. A raider takes a 60 damage hit with 25 shield and 100 armour remaining. What health is left?',
    ['Health = 100.0  \u2022  Shield = 25.0  \u2022  Armour = 100', 'Event AnyDamage \u2192 Damage = 60.0', 'afterShield = max(0, 60 \u2212 25)', 'reduced = afterShield \u00d7 (1 \u2212 100 \u00f7 200)', 'Health \u2212= reduced'],
    ['82.5', '75.0', '40.0', '92.5'], 0,
    '60 \u2212 25 shield = 35. Armour 100 gives 1 \u2212 100/200 = 0.5, so 35 \u00d7 0.5 = 17.5 reaches health. 100 \u2212 17.5 = 82.5.'),

  mcq('p2_10', 'o2_dmg', 'c2_dmg', 2,
    'Who should own the maths that turns a 60 damage hit into a health change?',
    ['The victim, on Event AnyDamage, using its own shield and armour values', 'The shooter, before calling Apply Damage, using the target it traced', 'The weapon actor, which caches every target it has damaged so far', 'The game mode, which recomputes all damage at the end of a cycle'], 0,
    'Apply Damage sends a raw amount and fires Event AnyDamage on the victim. The receiver applies its own defence, which keeps the rules in one place and makes a client that lies about damage harmless.')
]);

BOSS_PARTS.push({
  id: 'b2', act: 2, title: 'Contract: Rate of Fire',
  intro: 'A hunting pack has your extraction lane. Your weapon manager compiles or you walk out empty. Ninety seconds a stage, two misses ends it.',
  seconds: 90,
  stages: [
    cal('b2_1', 'o2_ball', 'c2_ball', 3,
      'A 3-cycle weapon (0.6 s per cycle) fires at a drone 12000 uu out, crossing at 500 uu/s. Muzzle speed is 24000 uu/s. How many uu of lead do you need?',
      250, 2, 'uu',
      't = 12000 \u00f7 24000 = 0.5 s  \u2192  lead = 500 \u00d7 0.5 = 250 uu',
      'The fire cycle is a distractor. Lead depends only on flight time and target velocity.'),
    ord('b2_2', 'o2_dmg', 'c2_dmg', 3,
      'Route an incoming hit through the defence chain in the order that keeps armour honest.',
      ['Event AnyDamage receives the raw amount', 'Subtract from shield and clamp at zero', 'Apply the armour curve to the remainder', 'Subtract the result from health', 'Branch on health at or below zero'],
      [0, 1, 2, 3, 4],
      'Shield absorbs raw damage. Armour reduces only what survives the shield. Reversing the two lets armour protect the shield as well and inflates effective health.'),
    bug('b2_3', 'o2_tick', 'c2_tick', 3,
      'The rifle keeps firing after the player swaps to a sidearm. Tap the missing step.',
      ['Set Timer by Event stored its handle in TH_Fire', 'Looping was set to true on the fire timer', 'Unequip clears the weapon mesh and input binding', 'Unequip never calls Clear and Invalidate Timer by Handle'], 3,
      'A looping timer outlives the object that started it unless you invalidate the handle. Unequip, death and reload all need the same cleanup call.'),
    mcq('b2_4', 'o2_trace', 'c2_trace', 3,
      'A shotgun fires twelve pellets per shot. Which choice keeps the frame budget intact?',
      ['Twelve simple line traces with trace complex left off', 'Twelve traces with trace complex on for per-triangle accuracy', 'Twelve projectile actors, each with its own ticking component', 'One trace, then a sphere overlap sized to the whole spread'], 0,
      'Simple collision is a handful of primitives; complex collision is the render mesh triangle by triangle. Twelve complex traces per shot at 600 RPM is a profiler screenshot nobody wants to see.')
  ]
});

/* ============================ ACT 3 ============================ */
CODEX_PARTS.push([
  cx('c3_struct', 3, 'Structs and Data Tables', 'o3_struct', [
    p('Hard-coding item stats inside a blueprint means a designer needs an engineer to change a price. A Data Table moves every item\u2019s numbers into a spreadsheet the engine reads at runtime.'),
    h('Step one: the row struct'),
    p('A Data Table needs a struct that describes one row. For loot that is usually S_ItemData with Display Name, Icon, Weight, Base Value, Max Stack and an Item Type enum. Create the struct first \u2014 you cannot make the table without it.'),
    h('Step two: the table'),
    p('Create the Data Table asset, pick S_ItemData as the row structure, and fill in rows. Every row has a Row Name, which is an FName and must be unique. Row names are your item IDs, so pick them once and never rename them.'),
    n('Get Data Table Row', 'exec', [['Data Table', 'Data Table', 'in'], ['Row Name', 'Name', 'in'], ['Out Row', 'Struct', 'out'], ['Row Found', 'exec', 'out'], ['Row Not Found', 'exec', 'out']], 'Two execution outputs. Wire Row Not Found to something visible during development or a typo becomes a silent empty item.'),
    warn('A Row Name is not a string comparison you can misspell safely. "Copper_Coil" and "copper_coil" are different names, and the only symptom is an item that quietly does not exist.'),
    g('Spawning loot from a table', [
      ['event', 'On Loot Rolled', 'Row Name'],
      ['fn', 'Get Data Table Row', 'DT_Items \u2022 Row Name'],
      ['flow', 'Row Not Found \u2192 Print String', 'dev-only warning'],
      ['pure', 'Break S_ItemData', 'Weight \u2022 Value \u2022 Max Stack'],
      ['fn', 'Add To Inventory', 'S_ItemStack (Row Name, Qty)']
    ], 'Store only the row name and a quantity in the pack. Look the rest up when you need it \u2014 duplicated stats go stale.'),
    k('Struct describes a row. Table stores the rows. Row Name is the key that joins them.')
  ], ['struct', 'Data Table', 'Row Name', 'FName', 'row structure']),

  cx('c3_slots', 3, 'Arrays and the 28-Slot Pack', 'o3_slots', [
    p('An array is an ordered list. The first entry is index 0, not 1. A 28 slot pack therefore runs from index 0 to index 27, and Last Index always equals Length \u2212 1.'),
    tb(['Node', 'Does', 'Watch out'], [
      ['Add', 'Appends to the end', 'Returns the new index'],
      ['Insert', 'Places at an index', 'Shifts everything after it'],
      ['Set Array Elem', 'Overwrites one slot', 'Size To Fit can grow the array'],
      ['Remove Index', 'Deletes and closes the gap', 'Every later index changes'],
      ['Length / Last Index', 'Count and final index', 'Length is 28, Last Index is 27'],
      ['Find', 'Index of a match, or \u22121', '\u22121 means not found']
    ]),
    warn('Remove Index inside a loop that counts upward will skip entries, because everything shifts down while your counter moves up. Loop backwards from Last Index to 0 when removing.'),
    h('Fixed slots, not a growing list'),
    p('A slot pack is not a list you append to. It is a fixed 28-entry array pre-filled with empty stacks, so slot 14 stays slot 14 even when it holds nothing. Removing an item sets that entry to an empty stack; it never shrinks the array, or every icon after it would jump left.'),
    h('Swapping two slots'),
    p('The classic three-step swap. You need the temporary copy because writing B into A destroys A before you can read it.'),
    f('temp = Slots[a]\nSlots[a] = Slots[b]\nSlots[b] = temp', 'This is drag and drop reordering in three nodes.'),
    warn('Array Get on a struct hands you a COPY by default. Editing that copy changes nothing in the array. Either use Set Array Elem to write the whole struct back, or right-click the Get and choose Get (a ref).'),
    k('0 to 27, never 1 to 28. Empty is a filled slot holding nothing.')
  ], ['array', 'index', 'Last Index', 'Set Array Elem', 'Remove Index', 'slot']),

  cx('c3_weight', 3, 'Encumbrance', 'o3_weight', [
    p('Slot count limits how many kinds of thing you carry. Weight limits how much. Running both is what forces the raider decision: three more alloy plates, or the legs to reach the extraction point.'),
    f('totalWeight = \u03a3 (item.Weight \u00d7 quantity)', 'Recompute on every add and remove; do not keep a running total that can drift out of sync.'),
    f('penalty = clamp((total \u2212 free) \u00f7 (max \u2212 free), 0, 1) \u00d7 0.5\nspeedMultiplier = 1 \u2212 penalty', 'Below the free allowance you are at full speed. At the maximum you move at half speed. Beyond it, refuse the pickup.'),
    p('Worked example. Free allowance 20 kg, maximum 40 kg, currently carrying 30 kg. penalty = (30 \u2212 20) \u00f7 20 \u00d7 0.5 = 0.25, so the frame moves at 0.75 of normal speed.'),
    g('Applying the penalty', [
      ['event', 'On Pack Changed', ''],
      ['pure', 'Sum weights of all stacks', 'ForEach over Slots'],
      ['pure', 'Compute speed multiplier', 'clamped'],
      ['fn', 'Set Max Walk Speed', 'BaseSpeed \u00d7 multiplier']
    ], 'Drive it from a change event, not from Tick. The pack only changes when something goes in or out.'),
    warn('Clamp both ends. An unclamped penalty on an overloaded pack produces a negative Max Walk Speed, and a negative walk speed is a frame that slides backwards.'),
    k('Weight is the cost of greed. Clamp it, event-drive it, show it on the HUD.')
  ], ['encumbrance', 'clamp', 'Max Walk Speed', 'free allowance']),

  cx('c3_xp', 3, 'Experience Curves', 'o3_xp', [
    p('Linear experience feels wrong: level 90 arrives as easily as level 9 and nothing means anything. Skilling games use an exponential curve so each level costs a fixed percentage more than the last.'),
    f('xpToLevel(L) = \u230a (1/4) \u00d7 \u03a3\u207f\u207c\u00b9\u2093\u208c\u2081 \u230a n + 300 \u00d7 2^(n/7) \u230b \u230b', 'The classic table this game uses. Level 2 costs 83. Level 50 costs 101,333. Level 99 costs 13,034,431 \u2014 and half of that total sits in the last ten levels.'),
    tb(['Level', 'Total XP', 'Gap from previous'], [
      ['1', '0', '\u2014'], ['10', '1,154', '154'], ['33', '20,224', '1,833'],
      ['34', '22,406', '2,182'], ['50', '101,333', '9,730'], ['70', '737,627', '69,890'], ['99', '13,034,431', '1,246,222']
    ]),
    h('Level from XP'),
    p('Do not try to invert that formula. Build the table once on begin play into an array of thresholds, then find the level with a loop that walks up while xp is greater than or equal to the next threshold. A 99-entry lookup is faster and clearer than any algebra.'),
    f('xpToNextLevel = threshold[L+1] \u2212 currentXp', 'This is the number the HUD shows, and the only one players actually feel.'),
    g('Awarding experience', [
      ['event', 'On Ticket Solved', 'Skill \u2022 Base XP'],
      ['pure', 'Base \u00d7 difficulty \u00d7 bonuses', 'rounded'],
      ['fn', 'Add XP to Skill Map', 'Map<Skill, Float>'],
      ['flow', 'Branch: level changed?', 'True \u2192 Level Up feedback']
    ], 'Compare the level before and after adding, rather than testing thresholds inline. One comparison, no duplicated maths.'),
    warn('Store total accumulated XP, never the current level plus a remainder. Rebalancing the curve later then costs you one table edit instead of a save migration.'),
    k('Exponential cost, table lookup, store the total.'),
    sim('xp')
  ], ['experience curve', 'threshold', 'exponential', 'level up'])
]);

PLATE_PARTS.push([
  cal('p3_01', 'o3_slots', 'c3_slots', 1,
    'Your raid pack has 28 slots. What number does Last Index return?',
    27, 0, 'index',
    'Arrays are zero-indexed: Length = 28, Last Index = Length \u2212 1 = 27',
    'Off-by-one here means either an unreachable 28th slot or an out-of-range access that returns an empty struct and no error.'),

  mcq('p3_02', 'o3_slots', 'c3_slots', 2,
    'A loop removes every depleted stack from the pack by counting from 0 up to Last Index. Some depleted stacks survive. Why?',
    ['Remove Index shifts later entries down while the counter keeps rising', 'Remove Index only marks entries and needs a Shrink call afterwards', 'The loop reads a copy of the array, so removals never reach the original', 'Last Index is cached at loop start and stops the loop one entry early'], 0,
    'Removing index 3 makes the old index 4 become index 3, but the counter has already moved to 4. Loop backwards from Last Index down to 0 and the shifting never touches entries you have not visited.'),

  ord('p3_03', 'o3_slots', 'c3_slots', 2,
    'Swap the contents of slot A and slot B without losing anything.',
    ['Copy Slots[A] into a temporary variable', 'Set Array Elem A to Slots[B]', 'Set Array Elem B to the temporary variable', 'Broadcast On Pack Changed'],
    [0, 1, 2, 3],
    'Without the temporary copy, writing B into A destroys A before you can read it, and both slots end up holding B.'),

  mcq('p3_04', 'o3_struct', 'c3_struct', 2,
    'Get Data Table Row is given the row name "copper_coil" but the table row is called "Copper_Coil". What happens?',
    ['Row Not Found fires and Out Row is an empty struct of default values', 'A compile error appears, since row names are validated at compile time', 'The nearest matching row is returned with a warning in the output log', 'The node falls through to the first row in the table as a safe default'], 0,
    'Row names are FNames and case matters. Nothing crashes and nothing warns at runtime, which is exactly why Row Not Found should be wired to a visible message during development.'),

  mat('p3_05', 'o3_slots', 'c3_slots', 2,
    'Match each array node to what it does to the indices around it.',
    ['Add', 'Insert', 'Remove Index', 'Set Array Elem'],
    ['Appends after the last entry', 'Shifts later entries up by one', 'Closes the gap, shifting down', 'Overwrites in place, no shift'],
    [0, 1, 2, 3],
    'Only Set Array Elem leaves every other index alone. That is why a fixed slot pack overwrites with an empty stack instead of removing.'),

  cal('p3_06', 'o3_weight', 'c3_weight', 3,
    'Free allowance 20 kg, maximum 40 kg, currently carrying 30 kg. What speed multiplier does the frame get?',
    0.75, 0.01, '\u00d7',
    'penalty = (30 \u2212 20) \u00f7 (40 \u2212 20) \u00d7 0.5 = 0.25  \u2192  multiplier = 1 \u2212 0.25 = 0.75',
    'Halfway into the encumbered band costs you half of the maximum penalty. At the 40 kg cap the multiplier bottoms out at 0.5.'),

  bug('p3_07', 'o3_slots', 'c3_slots', 3,
    'This graph should reduce a stack by one, but the pack never changes. Tap the faulty step.',
    ['Get Slots array from the inventory component', 'Array Get (a copy) at Index \u2192 S_ItemStack', 'Set Members in Struct: Quantity = Quantity \u2212 1', 'Broadcast On Pack Changed to refresh the HUD'], 1,
    'Get returns a copy of the struct. You edit the copy, it goes out of scope, and the array is untouched. Use Get (a ref), or write the edited struct back with Set Array Elem.'),

  cal('p3_08', 'o3_xp', 'c3_xp', 2,
    'Scavenging sits at 21,050 total XP. Level 33 needs 20,224 and level 34 needs 22,406. How much XP remains until the next level?',
    1356, 1, 'xp',
    'xpToNext = 22,406 \u2212 21,050 = 1,356',
    'The HUD only ever needs the difference to the next threshold. Store total XP and subtract; never store a level plus a remainder.'),

  trc('p3_09', 'o3_struct', 'c3_struct', 2,
    'Trace this loot spawn. DT_Items has no row named Ash_Filter. Which pin path executes?',
    ['On Loot Rolled \u2192 Row Name = "Ash_Filter"', 'Get Data Table Row (DT_Items)', '  \u251c Row Found  \u2192 Break S_ItemData \u2192 Add To Inventory', '  \u2514 Row Not Found \u2192 Print String'],
    ['Row Not Found, and Out Row holds struct defaults', 'Row Found, with every member left at zero', 'Neither, the node throws and aborts the graph', 'Both fire, Found first and then Not Found'], 0,
    'The node always fills Out Row \u2014 with defaults on a miss \u2014 and only one execution pin ever fires. Never read Out Row without checking which path you are on.'),

  dia('p3_10', 'o3_weight', 'c3_weight', 2,
    'Specify the raid pack: a full 28 slot grid, a free allowance of 20 kg, and a hard ceiling of 40 kg beyond which pickups are refused.',
    [{ label: 'Slot Count', unit: 'slots', min: 4, max: 40, step: 2, target: 28, tol: 0 },
     { label: 'Free Allowance', unit: 'kg', min: 0, max: 60, step: 5, target: 20, tol: 0 },
     { label: 'Maximum Weight', unit: 'kg', min: 10, max: 80, step: 5, target: 40, tol: 0 }],
    'Slots and weight are two separate limits doing two separate jobs: variety versus mass. The free allowance is the band where the player pays no penalty at all.')
]);

BOSS_PARTS.push({
  id: 'b3', act: 3, title: 'Contract: Full Pack',
  intro: 'The depot is collapsing and your pack is overweight. Sort the loadout under fire. Ninety seconds a stage, two misses ends it.',
  seconds: 90,
  stages: [
    cal('b3_1', 'o3_weight', 'c3_weight', 3,
      'Free allowance 15 kg, maximum 45 kg, current load 39 kg. What is the speed multiplier, to two decimals?',
      0.6, 0.01, '\u00d7',
      'penalty = (39 \u2212 15) \u00f7 (45 \u2212 15) \u00d7 0.5 = 0.4  \u2192  multiplier = 1 \u2212 0.4 = 0.60',
      'Eighty percent into the encumbered band costs eighty percent of the maximum penalty.'),
    bug('b3_2', 'o3_struct', 'c3_struct', 3,
      'Item weights on the HUD are correct at pickup but wrong after a balance patch. Tap the design fault.',
      ['The pack stores Row Name and Quantity per slot', 'Weight is copied into the slot struct at pickup time', 'Get Data Table Row is called when the HUD refreshes', 'DT_Items is the only place base weights are authored'], 1,
      'Copying a stat out of the Data Table duplicates the truth. The old value stays frozen in every existing pack. Store the Row Name, look the numbers up on demand.'),
    ord('b3_3', 'o3_slots', 'c3_slots', 3,
      'Order a safe pickup that respects both limits.',
      ['Look up the item row for weight and max stack', 'Reject if total weight plus item weight exceeds maximum', 'Fill existing stacks of the same item up to max stack', 'Place any remainder in the first empty slot', 'Recompute encumbrance and broadcast On Pack Changed'],
      [0, 1, 2, 3, 4],
      'Check before you mutate. Topping up existing stacks before consuming a fresh slot is what stops a pack full of single alloy plates.'),
    mcq('b3_4', 'o3_xp', 'c3_xp', 3,
      'Why build the level thresholds into an array on begin play instead of solving the curve each time XP is awarded?',
      ['A 99 entry lookup is cheaper and clearer than inverting the formula', 'Blueprint cannot evaluate exponents, so the curve must be precomputed', 'Arrays replicate to clients automatically while pure maths does not', 'The formula only produces valid results for levels below fifty'], 0,
      'The forward formula is simple; the inverse is not. Precompute once, then a short loop finds the level. Every skilling game in this genre ships exactly this array.')
  ]
});

/* ============================ ACT 4 ============================ */
CODEX_PARTS.push([
  cx('c4_iface', 4, 'Blueprint Interfaces', 'o4_iface', [
    p('A scrap pile, a weapon crate, a door and a downed raider are four unrelated blueprints. The player presses one button at all of them. Without a shared contract you end up with a chain of casts \u2014 try this class, else try that class \u2014 that grows every time an artist adds a prop.'),
    h('What an interface is'),
    p('A Blueprint Interface is a list of function signatures with no bodies. That is polymorphism: one call, many implementations, chosen by the receiver. Any blueprint can declare that it implements the interface, and each one writes its own version. Calling the function is then a single node that works on everything, and does nothing at all on actors that do not implement it.'),
    tb(['', 'Cast To BP_ScrapPile', 'Interface message'], [
      ['Works on', 'One class and its children', 'Anything that implements it'],
      ['Memory', 'Hard reference, loads the asset', 'No reference to the class'],
      ['Missing target', 'Cast Failed pin', 'Silently does nothing'],
      ['New prop types', 'Edit the caller every time', 'Caller never changes']
    ]),
    warn('Casting is not banned. Casting to a class you already own \u2014 your own character, your own controller \u2014 is fine. Casting to twelve unrelated prop classes from a shared input handler is the smell.'),
    h('Implementing versus responding'),
    p('An interface function with output pins must be implemented under Functions, where you build the body and return values. A function with no outputs shows up in the Event Graph as a red event node instead. Same interface, two different places to look, which trips up everyone once.'),
    n('Does Implement Interface', 'pure', [['Test Object', 'Object', 'in'], ['Interface', 'Class', 'in'], ['Return Value', 'Boolean', 'out']], 'Use it to decide whether to show a prompt at all. The call itself is already safe; the UI is what needs to know.'),
    g('One button, many props', [
      ['event', 'Input Action IA_Interact', 'Triggered'],
      ['pure', 'Get Focused Actor', 'from the sphere sweep'],
      ['flow', 'Does Implement Interface (BPI_Interactable)', 'False \u2192 exit'],
      ['fn', 'Interact (Message)', 'Instigator = self'],
      ['flow', 'each prop runs its own body', 'harvest, open, revive']
    ], 'The caller has no idea what it is talking to, and that is the point.'),
    k('Ask "what can this do", not "what class is this".')
  ], ['interface', 'BPI_Interactable', 'polymorphism', 'cast', 'hard reference', 'message']),

  cx('c4_enum', 4, 'Enum State Machines', 'o4_enum', [
    p('A loot node is Idle, then Harvesting, then Depleted, and it may be Locked. Tracking that with three booleans allows sixteen combinations, of which twelve are nonsense states like harvesting-and-depleted-at-once.'),
    p('An Enumeration is a named list of mutually exclusive states. One variable, one value, no impossible combinations. Switch on Enum then gives you an execution pin per state and the compiler tells you when you add a state and forget to handle it.'),
    n('Switch on Enum', 'exec', [['Selection', 'Enum', 'in'], ['(one exec out per value)', 'exec', 'out']], 'Adding a value to the enum adds a pin here. Unwired pins are visible holes rather than silent fallthrough.'),
    g('E_NodeState transitions', [
      ['flow', 'Idle', 'accepts Interact \u2192 Harvesting'],
      ['flow', 'Harvesting', 'timer per yield \u2192 Depleted when empty'],
      ['flow', 'Depleted', 'respawn timer \u2192 Idle'],
      ['flow', 'Locked', 'needs a key item \u2192 Idle']
    ], 'Draw the legal transitions before you write any of them. Every arrow you did not draw is a bug you did not have to fix.'),
    p('Put the transition in one place. A Set State function that runs exit logic for the old value and entry logic for the new one keeps effects, audio and UI from drifting apart. Nothing else should ever write the state variable directly.'),
    warn('Blueprint enums carry a hidden MAX entry. Never expose the raw integer index to a save file or a UI list without accounting for it.'),
    k('One enum, one truth. Change it through one function.'),
    sim('state')
  ], ['enum', 'Switch on Enum', 'state machine', 'transition']),

  cx('c4_overlap', 4, 'Overlaps and Focus Selection', 'o4_overlap', [
    p('Overlap events are how the world notices you arrived. They are also the most common source of "why is nothing happening" in a new project, because three separate settings must agree.'),
    tb(['Requirement', 'Where', 'Symptom if wrong'], [
      ['Generate Overlap Events \u2713', 'Both components', 'No event ever fires'],
      ['Response set to Overlap', 'Collision settings', 'A blocking hit instead'],
      ['Matching object channels', 'Both components', 'Events for the wrong things']
    ]),
    warn('Two components that BLOCK each other do not generate overlap events. If you want both a physical stop and a notification, use a blocking primitive plus a slightly larger overlap volume.'),
    n('On Component Begin Overlap', 'event', [['Overlapped Component', 'Primitive', 'out'], ['Other Actor', 'Actor', 'out'], ['Other Comp', 'Primitive', 'out'], ['Other Body Index', 'Integer', 'out'], ['From Sweep', 'Boolean', 'out'], ['Sweep Result', 'Hit Result', 'out']], 'Sweep Result is only valid when From Sweep is true. Reading it otherwise gives you a zeroed struct.'),
    h('Choosing what the player means'),
    p('When three lootables sit inside the interaction sphere, the right one is the one the player is looking at. The dot product of two unit vectors tells you how aligned they are: 1 is dead ahead, 0 is ninety degrees off, \u22121 is behind you.'),
    f('alignment = dot( cameraForward , normalize(target.Location \u2212 camera.Location) )', 'Keep the highest alignment above a threshold of about 0.6, which is a cone roughly 53\u00b0 wide.'),
    g('Radial menu build', [
      ['fn', 'Sphere Overlap Actors', 'radius 250 \u2022 class filter'],
      ['flow', 'ForEach \u2192 Does Implement Interface', 'skip non-interactables'],
      ['fn', 'Get Interaction Data (Message)', 'label \u2022 icon \u2022 state'],
      ['fn', 'Create Widget \u2192 Add Child To Panel', 'one entry per hit'],
      ['pure', 'Sort by dot product', 'highest becomes focused']
    ], 'Rebuild the list on overlap change, not on Tick. A menu that rebuilds sixty times a second cannot be clicked.'),
    k('Both components opt in, responses must be Overlap, and the dot product decides who the player meant.')
  ], ['overlap', 'Generate Overlap Events', 'dot product', 'Sphere Overlap Actors', 'normalize']),

  cx('c4_gate', 4, 'Extraction Gates', 'o4_gate', [
    p('An extraction is a promise the player has to keep: stand in the zone, stay alive, hold still while a bar fills, and the pack becomes yours. All the tension comes from the fact that it can be interrupted.'),
    g('Gate lifecycle', [
      ['event', 'On Begin Overlap (Extraction Volume)', 'Other Actor is a raider'],
      ['flow', 'Branch: gate armed and not already lifting?', ''],
      ['fn', 'Set Timer by Event (Looping)', 'Time = 0.25 \u2022 tick the hold'],
      ['flow', 'Each tick: still overlapping and alive?', 'False \u2192 cancel'],
      ['flow', 'Elapsed \u2265 hold time \u2192 Extract', 'Clear and Invalidate Timer']
    ], 'A short looping timer beats Event Tick here: it is cheap, it is cancellable by handle, and the interval is the resolution of the progress bar.'),
    f('progress = elapsed \u00f7 holdTime            checks = holdTime \u00f7 interval', 'A 12 second hold checked every 0.25 s is 48 checks and a bar that moves in 2% steps.'),
    p('On Component End Overlap, clear the handle and reset elapsed. Deciding whether leaving resets the bar to zero or merely pauses it is a design choice with real consequences: resetting punishes a dodge, pausing rewards it.'),
    warn('Do not call Extract from the overlap event itself. Overlaps can fire more than once in a frame across multiple components; gate the work behind a state enum so it can only run once.'),
    k('Arm, hold, verify continuously, then commit exactly once.')
  ], ['extraction gate', 'looping timer', 'End Overlap', 'progress'])
]);

PLATE_PARTS.push([
  mcq('p4_01', 'o4_iface', 'c4_iface', 2,
    'Your interact handler casts to BP_ScrapPile, then BP_Crate, then BP_Door. An artist adds BP_FuelDrum. What is the real cost of this pattern?',
    ['The caller is edited for every new class, and hard references load them all', 'Casts fail at compile time whenever a new class is added to the project', 'Each cast copies the target actor, so memory rises with every prop in range', 'The engine limits a graph to three casts, so the fourth silently does nothing'], 0,
    'Each cast is a hard reference: loading the handler drags every prop class into memory with it. An interface call knows nothing about the classes and never needs editing.'),

  ord('p4_02', 'o4_iface', 'c4_iface', 2,
    'Order a safe interface interaction, from button press to prop response.',
    ['Read the focused actor from the interaction sweep', 'Check Does Implement Interface for BPI_Interactable', 'Call Get Interaction Data as a message', 'Call Interact as a message with self as instigator', 'The prop runs its own implementation'],
    [0, 1, 2, 3, 4],
    'Find the target, confirm it can answer, ask what it is before acting on it, then send the verb. The prop \u2014 not the caller \u2014 decides what interacting means.'),

  mcq('p4_03', 'o4_overlap', 'c4_overlap', 2,
    'Your extraction volume never fires On Component Begin Overlap when the raider walks in. Which cause fits the symptom exactly?',
    ['One of the two components has Generate Overlap Events switched off', 'The volume is larger than the raider capsule, so no event is generated', 'Overlap events only fire on the server and never reach a listening client', 'The event needs a Tick connection to poll the volume for occupants'], 0,
    'Both components have to opt in. It is the first thing to check, ahead of channels and responses, because it is a single unticked box with no warning attached.'),

  mat('p4_04', 'o4_enum', 'c4_enum', 2,
    'Match each loot node state to what it accepts.',
    ['Idle', 'Harvesting', 'Depleted', 'Locked'],
    ['Accepts interaction and starts yielding', 'Runs a yield timer, refuses new starts', 'Waits on a respawn timer, gives nothing', 'Refuses everything until a key is held'],
    [0, 1, 2, 3],
    'Each state answers the same message differently. That is the whole value of the enum: one variable decides which body of logic is legal right now.'),

  bug('p4_05', 'o4_iface', 'c4_iface', 3,
    'Fuel drums are ignored by the interact button while scrap piles work fine. Tap the line to replace.',
    ['Sphere Overlap Actors gathers everything in 250 uu', 'Cast To BP_ScrapPile on the focused actor', 'Harvest is called on the cast result', 'The HUD prompt is shown when the cast succeeds'], 1,
    'The cast is the filter that excludes anything that is not a scrap pile. Swap it for Does Implement Interface plus an interface message and the drum answers for itself.'),

  trc('p4_06', 'o4_iface', 'c4_iface', 2,
    'Trace this call. BP_Rubble does not implement BPI_Interactable. What happens at the message node?',
    ['Focused Actor = BP_Rubble', 'Interact (Message) \u2192 Instigator = self', 'Execution continues to Play Interact Sound'],
    ['Nothing runs on the target, and execution carries on', 'The graph aborts with an accessed none warning', 'The engine implements the interface at runtime', 'A cast failed pin fires and skips the sound'], 0,
    'Interface messages are safe by design: on an actor that does not implement them they are a no-op and execution continues. Convenient, and also why a silent no-op can hide a missing implementation for weeks.'),

  dia('p4_07', 'o4_gate', 'c4_gate', 2,
    'Configure the extraction gate: a 12 second hold, a progress bar that steps in two percent increments, and a trigger radius of four metres.',
    [{ label: 'Hold Time', unit: 's', min: 2, max: 30, step: 1, target: 12, tol: 0 },
     { label: 'Check Interval', unit: 's', min: 0.05, max: 1, step: 0.05, target: 0.25, tol: 0 },
     { label: 'Volume Radius', unit: 'uu', min: 100, max: 1200, step: 50, target: 400, tol: 0 }],
    'Two percent per step means 50 steps across 12 seconds, so the interval is 12 \u00f7 50 = 0.24, and the nearest usable setting is 0.25. Four metres is 400 uu.'),

  cal('p4_08', 'o4_gate', 'c4_gate', 2,
    'A 15 second extraction hold is verified by a looping timer running every 0.25 seconds. How many verification checks run across a full extraction?',
    60, 0, 'checks',
    'checks = 15 \u00f7 0.25 = 60',
    'Each check re-confirms the raider is still inside and still alive. The interval is also the resolution of the progress bar, so it is a UI decision as much as a logic one.'),

  mcq('p4_09', 'o4_enum', 'c4_enum', 2,
    'Why replace three booleans (bIsHarvesting, bIsDepleted, bIsLocked) with a single enum?',
    ['Three booleans allow combinations that no valid node should ever be in', 'Enums use less memory than booleans, which matters across many nodes', 'Booleans cannot be read from another blueprint without an interface call', 'Switch nodes refuse to accept boolean inputs in a state machine graph'], 0,
    'Eight combinations exist, four of them nonsense such as depleted while harvesting. An enum makes illegal states unrepresentable instead of merely discouraged.'),

  mcq('p4_10', 'o4_overlap', 'c4_overlap', 3,
    'Three lootables sit inside the interaction sphere. Which one should the prompt point at?',
    ['The highest dot product between camera forward and the direction to it', 'The one nearest the capsule, since distance is the honest measure', 'The one added to the overlap array first, keeping selection stable', 'The one with the largest collision volume, being hardest to miss'], 0,
    'Distance alone picks up the drum behind your shoulder. The dot product is the cheap answer to "which of these am I actually looking at", and a threshold of about 0.6 gives a comfortable cone.')
]);

BOSS_PARTS.push({
  id: 'b4', act: 4, title: 'Contract: The Vaulted Substation',
  intro: 'Retrieval job, live zone, one extraction window. Ninety seconds a stage, two misses ends it.',
  seconds: 90,
  stages: [
    ord('b4_1', 'o4_gate', 'c4_gate', 3,
      'Order the extraction gate so it can never fire twice.',
      ['On Begin Overlap sets state to Lifting', 'Set Timer by Event, looping at the check interval', 'Each check confirms overlap and health', 'Elapsed reaches hold time', 'Clear and Invalidate the handle, then extract once'],
      [0, 1, 2, 3, 4],
      'The state change comes first so a second overlap in the same frame is rejected. Invalidating the handle before the extract call stops a queued tick from running it again.'),
    mcq('b4_2', 'o4_iface', 'c4_iface', 3,
      'An interface function returns a display name and an icon. Where do you build its body?',
      ['Under Functions, where output pins can be filled and returned', 'In the Event Graph, as a red event node with no return', 'In the interface asset itself, which holds the shared body', 'In the Construction Script, which runs before any caller'], 0,
      'Outputs mean it must be a function. Signatures with no outputs appear as events in the Event Graph instead, which is why half an interface can look like it is missing.'),
    bug('b4_3', 'o4_enum', 'c4_enum', 3,
      'A depleted scrap node can still be harvested if the player spams interact. Tap the fault.',
      ['E_NodeState has Idle, Harvesting, Depleted and Locked', 'Interact runs its yield logic before checking the state', 'Set State runs exit and entry logic in one place', 'The respawn timer moves Depleted back to Idle'], 1,
      'Order of operations. Validate the current state before doing the work, or a burst of input slips several harvests in ahead of the state change.'),
    cal('b4_4', 'o4_gate', 'c4_gate', 3,
      'A raider stands in a 20 second extraction gate, leaves at 14 seconds, and the design pauses rather than resets. They return 3 seconds later. How many more seconds of hold are required?',
      6, 0, 's',
      'elapsed is preserved at 14 s  \u2192  remaining = 20 \u2212 14 = 6 s',
      'Pausing means elapsed survives the interruption, so time away costs nothing but time. A resetting gate would have demanded all 20 again.')
  ]
});

/* ============================ ACT 5 ============================ */
CODEX_PARTS.push([
  cx('c5_bt', 5, 'Behavior Trees and the Blackboard', 'o5_bt', [
    p('An enemy brain is not a pile of branches on Tick. Unreal splits it in two: a Blackboard holds what the AI knows, and a Behavior Tree decides what it does about it. The AI Controller runs the tree; the pawn just moves.'),
    h('The blackboard'),
    p('A Blackboard is a named set of typed values \u2014 TargetActor (Object), LastKnownLocation (Vector), IsInvestigating (Bool), Stance (Enum). Every decorator and task reads and writes these keys. If a decision depends on it, it belongs on the blackboard.'),
    h('Two composites you cannot avoid'),
    tb(['Composite', 'Runs children', 'Succeeds when', 'Reads as'], [
      ['Selector', 'Left to right until one SUCCEEDS', 'Any child succeeds', 'Try this, else that'],
      ['Sequence', 'Left to right until one FAILS', 'All children succeed', 'Do this, then that']
    ]),
    p('Priority is literally left to right. Combat sits left of investigate, which sits left of patrol, so the moment combat becomes viable the selector picks it. Order is your priority system \u2014 there is no other one.'),
    g('A working patrol brain', [
      ['flow', 'ROOT \u2192 Selector', ''],
      ['flow', '\u251c Sequence "Engage"', 'Decorator: TargetActor is set'],
      ['flow', '\u2502  \u2514 Move To \u2022 Face \u2022 Fire Burst', ''],
      ['flow', '\u251c Sequence "Investigate"', 'Decorator: LastKnownLocation is set'],
      ['flow', '\u2502  \u2514 Move To \u2022 Wait 3 \u2022 Clear key', ''],
      ['flow', '\u2514 Sequence "Patrol"', 'always available fallback'],
    ], 'The rightmost branch must never fail, or the whole tree fails and restarts from the root.'),
    tb(['Piece', 'Where it lives', 'Job'], [
      ['Decorator', 'On any node', 'A condition that gates the branch'],
      ['Service', 'On a composite', 'Ticks while that branch is active'],
      ['Task', 'A leaf', 'Does the thing, returns success or failure']
    ]),
    warn('A decorator only re-evaluates when its branch is entered, unless you set Observer Aborts. Use Self to abandon your own branch when the condition dies, and Lower Priority to let a higher branch interrupt one to its right.'),
    warn('A custom BT task that never calls Finish Execute hangs the tree forever. The AI stands still and looks broken, and nothing appears in the log.'),
    k('Blackboard is memory. Selector is a fallback list. Sequence is a checklist. Left is high priority.')
  ], ['Behavior Tree', 'Blackboard', 'Selector', 'Sequence', 'decorator', 'service', 'task', 'Observer Aborts']),

  cx('c5_perc', 5, 'AI Perception', 'o5_perc', [
    p('Perception is a component on the AI Controller that turns the world into stimuli. Configure sight, hearing or damage senses, then respond to a single event when something is sensed or lost.'),
    n('AI Perception Component', 'flow', [['Sight Radius', 'Float', 'in'], ['Lose Sight Radius', 'Float', 'in'], ['Peripheral Vision Half Angle', 'Float', 'in'], ['Auto Success Range from Last Seen', 'Float', 'in'], ['Detection by Affiliation', 'Flags', 'in']], 'Half angle, not full angle: 60 here means a 120\u00b0 cone.'),
    warn('Lose Sight Radius must be LARGER than Sight Radius. Set them equal or inverted and a target standing on the boundary is acquired and dropped every frame, which flickers the whole brain.'),
    warn('The most expensive hour in any new project: a pawn with no team is Neutral, and Detection by Affiliation has Detect Neutrals switched OFF by default. Perfect configuration, no detections, no error.'),
    p('Perception runs on its own update, not on your Tick. Sight is a periodic check against a cone and two radii, and hearing is an event any noise-making actor reports. You never poll it; you respond to it.'),
    n('On Target Perception Updated', 'event', [['Actor', 'Actor', 'out'], ['Stimulus', 'AI Stimulus', 'out']], 'Fires on gain AND on loss. Break the stimulus and read Was Successfully Sensed to tell which one you got.'),
    g('Acquire and forget', [
      ['event', 'On Target Perception Updated', 'Actor \u2022 Stimulus'],
      ['flow', 'Branch: Was Successfully Sensed', ''],
      ['fn', 'True \u2192 Set TargetActor key', 'blackboard'],
      ['fn', 'False \u2192 Set LastKnownLocation, clear TargetActor', 'from Stimulus Location'],
      ['fn', 'Set Timer \u2192 clear LastKnownLocation after 8 s', 'the forgetting curve']
    ], 'Losing sight should not delete knowledge instantly. Writing the last known location is what makes a drone search instead of shrugging.'),
    k('Sensed and lost arrive on the same event. Lose radius is bigger. Neutrals need an explicit tick.')
  ], ['AI Perception', 'stimulus', 'Sight Radius', 'Lose Sight Radius', 'affiliation', 'Was Successfully Sensed']),

  cx('c5_eqs', 5, 'Environment Queries', 'o5_eqs', [
    p('Behavior trees decide what to do. Environment Query System decides where. An EQS query generates candidate points, scores them with tests, and hands back the best one \u2014 which is how a drone finds cover to your flank instead of running at your face.'),
    tb(['Piece', 'Examples', 'Note'], [
      ['Generator', 'Points: Grid, Donut, Circle, Cone', 'Donut around the player is the flanking generator'],
      ['Test: Distance', 'To querier or to context', 'Score it, do not just filter it'],
      ['Test: Trace', 'Line of sight to the player', 'Filter out points with no shot'],
      ['Test: Dot', 'Facing alignment', 'Prefer points off the target\u2019s nose'],
      ['Test: Pathfinding', 'Path exists / path cost', 'Rejects the far side of a chasm']
    ]),
    p('Each test can filter (throw points away) or score (rank them), or both. Scoring uses a normalised curve so different units \u2014 centimetres and dot products \u2014 can be compared. Set one test to Filter Only when it is a hard rule, such as "must have line of sight".'),
    warn('Cost scales with points times tests. A 40 by 40 grid with four tests is 6,400 evaluations for one drone. Prefer a donut of 24 points, and never run a query on every tick.'),
    g('Flanking position query', [
      ['flow', 'Generator: Donut around TargetActor', 'inner 600 \u2022 outer 1400 \u2022 24 points'],
      ['flow', 'Test: Pathfinding \u2014 Filter', 'reachable only'],
      ['flow', 'Test: Trace \u2014 Filter', 'line of sight to target'],
      ['flow', 'Test: Dot \u2014 Score, inverted', 'prefer outside the target\u2019s facing'],
      ['fn', 'Run EQS Query \u2192 best point', 'into Move To']
    ], 'Filters first, scores second. Cheap filters shrink the set the expensive tests have to walk.'),
    k('Generate candidates, filter the illegal, score the rest, take the winner.')
  ], ['EQS', 'generator', 'query test', 'donut', 'pathfinding']),

  cx('c5_turret', 5, 'Turret Lead and Threat Heat', 'o5_turret', [
    p('A turret that aims where you are always misses. It must aim where you will be, using the same time-of-flight maths from Act 2 \u2014 now solved from the machine\u2019s side.'),
    f('t = distance \u00f7 projectileSpeed\naimPoint = targetLocation + targetVelocity \u00d7 t', 'First-order lead. Good enough for anything crossing at a steady speed.'),
    p('Moving the aim point changes the distance, which changes t, which changes the aim point. Feed the result back through the formula once and the error usually drops below a pixel. Two iterations is plenty; a solver that loops until it converges is a frame hitch waiting to happen.'),
    f('finalRotation = FindLookAtRotation(muzzle, aimPoint)\nturret = RInterpTo(current, finalRotation, dt, traverseSpeed)', 'Never snap a turret to the solution. Traverse speed is the counterplay: it is what makes strafing work.'),
    h('Threat heat'),
    p('Heat is one float that remembers how loud you have been. Every noisy act adds to it, time removes from it, and thresholds change what the zone spawns. It is the director that makes a long deployment more dangerous than two short ones.'),
    f('heat = clamp(heat + \u03a3 events \u2212 decayRate \u00d7 deltaSeconds, 0, 100)', 'Gunfire +6, a downed drone +12, an opened vault +20, decay 4 per second.'),
    tb(['Heat', 'Zone response'], [['0\u201344', 'Ambient patrols'], ['45\u201377', 'Hunting pack vectors in'], ['78\u201399', 'Sentinel deploys'], ['100', 'Zone overrun, extraction only']]),
    warn('Decay must run on a slow timer or a per-second calculation \u2014 not as a flat subtraction on Tick, or your director becomes twice as forgiving at 120 fps.'),
    k('Lead with time of flight, traverse with an interp, and let heat decay against real seconds.'),
    sim('heat')
  ], ['lead', 'FindLookAtRotation', 'traverse speed', 'threat heat', 'decay'])
]);

PLATE_PARTS.push([
  mcq('p5_01', 'o5_bt', 'c5_bt', 2,
    'A Selector holds Engage, then Investigate, then Patrol. The Engage branch fails because there is no target. What runs next?',
    ['Investigate, because a selector tries children until one succeeds', 'Patrol, because a failed child sends the selector to its last option', 'Nothing, because a failed child fails the selector and the tree restarts', 'Engage again, because selectors retry a failed child before moving on'], 0,
    'Selector is a fallback list read left to right. Sequence is the opposite: it stops at the first failure. Most broken trees are one of those two mixed up.'),

  mcq('p5_02', 'o5_perc', 'c5_perc', 3,
    'Sight is configured with generous radii and a wide cone, but the drone never detects the player. Nothing is logged. What is it?',
    ['Detect Neutrals is off, and a pawn with no team is neutral', 'The perception component was added to the pawn instead of the mesh', 'Sight Radius must be set on the player pawn as well as the drone', 'Perception is disabled until the behavior tree writes a target key'], 0,
    'Affiliation defaults to enemies only, and a pawn with no team registers as neutral. The configuration is valid, so nothing warns you. This one has cost more hours than any other setting in the AI toolkit.'),

  ord('p5_03', 'o5_bt', 'c5_bt', 2,
    'Order the setup that gets a behavior tree running on a drone.',
    ['Create the Blackboard and its keys', 'Create the Behavior Tree and assign the blackboard', 'Run Behavior Tree from the AI Controller on possess', 'Add a service to keep TargetActor current', 'Add tasks under the composites to act on the keys'],
    [0, 1, 2, 3, 4],
    'Keys exist before anything can reference them, the tree needs the blackboard assigned, and the controller is what actually starts it. Services keep the keys honest; tasks consume them.'),

  mat('p5_04', 'o5_bt', 'c5_bt', 2,
    'Match each behavior tree piece to its role.',
    ['Blackboard key', 'Decorator', 'Service', 'Task'],
    ['A typed value the whole tree shares', 'A condition that gates a branch', 'Ticks while its branch is active', 'A leaf that performs the action'],
    [0, 1, 2, 3],
    'Decorators ask, services update, tasks do, and the blackboard is the only memory any of them share.'),

  cal('p5_05', 'o5_turret', 'c5_turret', 3,
    'A turret at 4500 uu tracks a raider crossing at 800 uu/s. Its bolt travels at 15000 uu/s. How far ahead of the raider does the first-order solution aim?',
    240, 2, 'uu',
    't = 4500 \u00f7 15000 = 0.3 s  \u2192  lead = 800 \u00d7 0.3 = 240 uu',
    'Identical maths to your own lead in Act 2, run from the machine\u2019s side. Feeding the result back once refines it, but at this range the correction is under a uu.'),

  dia('p5_06', 'o5_perc', 'c5_perc', 2,
    'Configure sentry sight: it spots at thirty metres, only gives up at thirty-five, and watches a 120 degree cone.',
    [{ label: 'Sight Radius', unit: 'uu', min: 500, max: 6000, step: 250, target: 3000, tol: 0 },
     { label: 'Lose Sight Radius', unit: 'uu', min: 500, max: 6000, step: 250, target: 3500, tol: 0 },
     { label: 'Peripheral Half Angle', unit: '\u00b0', min: 10, max: 90, step: 5, target: 60, tol: 0 }],
    'Thirty metres is 3000 uu. The lose radius is deliberately larger to create hysteresis. The field is a HALF angle, so a 120\u00b0 cone is 60 here.'),

  bug('p5_07', 'o5_perc', 'c5_perc', 3,
    'A drone acquires and drops the same raider several times a second while they stand still. Tap the setting at fault.',
    ['Sight Radius = 3000', 'Lose Sight Radius = 2800', 'Peripheral Vision Half Angle = 60', 'Auto Success Range from Last Seen = 500'], 1,
    'A lose radius smaller than the sight radius creates a band where the target is simultaneously acquirable and forgettable. Make it larger \u2014 hysteresis is the whole point of having two numbers.'),

  trc('p5_08', 'o5_bt', 'c5_bt', 3,
    'Trace this Sequence. Move To succeeds, Play Alert Sound succeeds, Fire Burst FAILS. What does Wait 2s do?',
    ['Sequence "Engage"', '  \u251c Move To Target      \u2192 Success', '  \u251c Play Alert Sound    \u2192 Success', '  \u251c Fire Burst          \u2192 Failure', '  \u2514 Wait 2s             \u2192 ?'],
    ['It never runs, and the sequence reports failure upward', 'It runs anyway, since a sequence completes every child', 'It runs and converts the sequence result back to success', 'It retries Fire Burst first, then runs if that succeeds'], 0,
    'A sequence stops dead at the first failing child and fails itself. Anything that must happen regardless \u2014 cleanup, cooldowns \u2014 belongs outside the sequence or under a decorator that cannot fail.'),

  cal('p5_09', 'o5_turret', 'c5_turret', 2,
    'Zone heat is at 82 and the raider goes quiet for 6 seconds. Decay is 4 per second. What is the heat when they move again?',
    58, 0, 'heat',
    'heat = 82 \u2212 (4 \u00d7 6) = 58',
    'Fifty-eight still sits in the hunting band, so the pack keeps vectoring in. Dropping below 45 takes another 4 seconds of silence.'),

  mcq('p5_10', 'o5_eqs', 'c5_eqs', 2,
    'A drone should attack from a position off your flank with a clear line of sight. Which tool produces that position?',
    ['An EQS donut generator filtered by trace and scored by facing', 'A behavior tree selector with one branch per compass direction', 'A perception update that writes a flank location to the blackboard', 'A nav mesh query for the point furthest from the raider capsule'], 0,
    'Behavior trees choose what; EQS chooses where. The donut sets the standoff band, the trace filter guarantees a shot, and an inverted dot score prefers the angle you are not looking at.')
]);

BOSS_PARTS.push({
  id: 'b5', act: 5, title: 'Contract: Hatchery Sweep',
  intro: 'A sentinel is spinning up and two swarms are inbound. Ninety seconds a stage, two misses ends it.',
  seconds: 90,
  stages: [
    cal('b5_1', 'o5_turret', 'c5_turret', 3,
      'A laser turret at 9000 uu fires at 30000 uu/s. Its target crosses at 1200 uu/s. How many uu of lead does the solution need?',
      360, 3, 'uu',
      't = 9000 \u00f7 30000 = 0.3 s  \u2192  lead = 1200 \u00d7 0.3 = 360 uu',
      'Faster bolts shorten flight time, which shrinks lead. That is why the counterplay to a high velocity turret is range, not strafe speed.'),
    mcq('b5_2', 'o5_bt', 'c5_bt', 3,
      'A drone keeps chasing a raider who has already extracted, because the decorator that checked the target only ran on entry. What fixes it?',
      ['Set Observer Aborts to Self on the decorator guarding the branch', 'Move the decorator onto the task instead of the sequence above it', 'Add a service that restarts the tree from the root every second', 'Give the chase task a shorter time limit so it fails on its own'], 0,
      'Observer Aborts is what makes a decorator keep watching. Self abandons its own branch when the condition dies; Lower Priority lets it interrupt branches to its right.'),
    bug('b5_3', 'o5_turret', 'c5_turret', 3,
      'Zone heat decays twice as fast on a 120 fps machine as on a 60 fps one. Tap the fault.',
      ['Heat gains are added when an event broadcasts', 'Event Tick subtracts a flat 0.05 from heat each frame', 'Heat is clamped between 0 and 100 after every change', 'Thresholds are checked whenever heat changes value'], 1,
      'A flat subtraction per frame is a rate measured in frames. Multiply the decay rate by Delta Seconds, or move decay onto a fixed interval timer.'),
    ord('b5_4', 'o5_eqs', 'c5_eqs', 3,
      'Order an EQS flanking query so the expensive work runs on the fewest points.',
      ['Generate a donut of points around the target', 'Filter by pathfinding reachability', 'Filter by line of sight trace', 'Score by inverted facing alignment', 'Return the highest scoring point to Move To'],
      [0, 1, 2, 3, 4],
      'Generate, then filter cheapest-first, then score only what survives. Scoring before filtering means paying for points you were always going to discard.')
  ]
});

/* ============================ ACT 6 ============================ */
CODEX_PARTS.push([
  cx('c6_bank', 6, 'The Stash: Transfers and Stack Caps', 'o6_bank', [
    p('The pack is slot based because slots are the pressure. The stash is not: it holds a quantity per item type with no arrangement to manage. That makes it a Map from Row Name to Integer, not an array of slots.'),
    tb(['', 'Raid pack', 'Bunker stash'], [
      ['Structure', 'Fixed array of slots', 'Map<Name, Integer>'],
      ['Order matters', 'Yes, drag and drop', 'No, sorted on display'],
      ['Limits', 'Slots and weight', 'Optional per-item cap'],
      ['Lookup', 'Walk the array', 'Direct key access']
    ]),
    h('The only transfer formula you need'),
    f('moved = min( requested , sourceQuantity , stackCap \u2212 destinationQuantity )', 'Every deposit, withdraw, split and merge in the game is this line. Compute it BEFORE touching either side.'),
    p('Worked example. You request 15 alloy. The pack holds 15. The destination stack holds 12 of a 20 cap. moved = min(15, 15, 8) = 8, so eight move and seven stay behind.'),
    warn('Order of operations is a duplication exploit. Add to the destination first and the source removal can still fail \u2014 on a full stash, a closed widget, a dropped packet \u2014 leaving the player with both copies. Compute moved, subtract from source, add to destination, in that order, and never move more than moved.'),
    g('Deposit all of one type', [
      ['event', 'On Deposit Clicked', 'Row Name \u2022 Requested'],
      ['pure', 'moved = min(requested, inPack, cap \u2212 inStash)', ''],
      ['flow', 'Branch: moved > 0', 'False \u2192 show "no space"'],
      ['fn', 'Remove moved from pack', 'source first'],
      ['fn', 'Add moved to stash map', 'then destination'],
      ['fn', 'Broadcast On Stash Changed', 'one event, both panels refresh']
    ], 'One event dispatcher refreshes every listening widget. The stash does not know what a widget is.'),
    k('min of three. Source first. Broadcast once.')
  ], ['stash', 'Map', 'stack cap', 'transfer', 'event dispatcher']),

  cx('c6_widget', 6, 'Widget Switchers and HUD Discipline', 'o6_widget', [
    p('A stash screen with Pack, Stash, Trade and Contracts tabs is four panels that share one frame. A Widget Switcher holds all four as children and shows exactly one, chosen by Active Widget Index.'),
    n('Widget Switcher', 'flow', [['Active Widget Index', 'Integer', 'in'], ['Set Active Widget Index', 'exec', 'in'], ['Set Active Widget', 'exec', 'in']], 'Index order is child order in the hierarchy. Reordering children in the designer silently renumbers your tabs.'),
    warn('Prefer Set Active Widget with a direct reference over Set Active Widget Index with a hard-coded number, or use an enum cast to int. Raw integers scattered through a graph break the day someone drags a panel.'),
    h('Bindings are a trap'),
    p('A property binding on a Text block looks free and evaluates every single frame the widget is visible. Twenty bound fields on a stash screen is twenty function calls per frame to display numbers that change twice a minute.'),
    tb(['Approach', 'Cost', 'Use when'], [
      ['Property binding', 'Every frame, always', 'Prototyping only'],
      ['Event dispatcher', 'Once per change', 'Everything real'],
      ['Timer refresh', 'Fixed interval', 'Countdowns and clocks']
    ]),
    g('Event-driven refresh', [
      ['event', 'Event Construct', 'widget created'],
      ['fn', 'Bind Event to On Stash Changed', 'component dispatcher'],
      ['event', 'On Stash Changed', 'fires only on real changes'],
      ['fn', 'Rebuild the item list', 'Clear Children \u2192 Create Widget \u2192 Add Child']
    ], 'Unbind on Event Destruct, or a destroyed widget can be called on a live dispatcher.'),
    h('Text is not String'),
    p('Text is the localisable, formatted type: it is what UI fields take. String is raw and comparable. Use Format Text with named placeholders rather than gluing strings together, so translators can move the pieces around.'),
    f('Format Text: "{qty}\u00d7 {item} \u2014 {value} scrap"', 'Placeholders are filled by name, in any order, which is exactly what glued strings cannot survive.'),
    k('One switcher, one visible child, zero per-frame bindings.')
  ], ['Widget Switcher', 'Active Widget Index', 'property binding', 'Format Text', 'Text vs String']),

  cx('c6_price', 6, 'Reputation Pricing', 'o6_price', [
    p('A vendor with fixed prices is a vending machine. Prices that move with standing turn the trader into a relationship, and give the player a second progression track that has nothing to do with combat.'),
    f('buyPrice  = base \u00d7 (1.35 \u2212 rep \u00d7 0.005)     clamped to \u2265 base \u00d7 1.05\nsellPrice = base \u00d7 (0.65 + rep \u00d7 0.005)     clamped to \u2264 base \u00d7 0.95', 'Reputation runs 0 to 100. The gap between the two lines is the spread, and it is where the vendor makes a living.'),
    p('Worked example at reputation 40 on a base value of 200. Buy = 200 \u00d7 (1.35 \u2212 0.20) = 230. Sell = 200 \u00d7 (0.65 + 0.20) = 170. The spread has narrowed from 140 scrap at zero reputation to 60.'),
    warn('Clamp both ends or high reputation eventually makes buy cheaper than sell, and the player buys and sells the same crate in a loop for infinite scrap. Every economy with unclamped modifiers ships this bug at least once.'),
    g('Price a line item', [
      ['pure', 'Get Data Table Row \u2192 Base Value', 'DT_Items'],
      ['pure', 'Apply reputation formula', 'buy or sell branch'],
      ['pure', 'Clamp \u2192 Round to integer', 'never show 172.4 scrap'],
      ['fn', 'Format Text \u2192 Set Text', 'one bound field, on change']
    ], 'Round at the end, once. Rounding partway through and then multiplying leaks scrap in the player\u2019s favour.'),
    k('Two lines, both clamped, rounded last.'),
    sim('price')
  ], ['reputation', 'spread', 'buy price', 'sell price', 'clamp']),

  cx('c6_dialog', 6, 'Struct-Driven Dialogue', 'o6_dialog', [
    p('A branching conversation built from Branch nodes becomes unreadable at about the third question. Store the conversation as data instead: a Data Table where each row is one node, and the graph only walks it.'),
    tb(['S_DialogueNode member', 'Type', 'Purpose'], [
      ['NodeID', 'Name', 'The row key'],
      ['Speaker', 'Name', 'Who is talking'],
      ['Body', 'Text', 'What they say'],
      ['Options', 'Array of struct', 'Player replies'],
      ['OnEnterTag', 'Name', 'Optional hook: give quest, open shop']
    ]),
    p('Each option carries its own reply Text, a NextID pointing at another row, and a requirement such as a minimum reputation or an item. Rendering a node is: look up the row, set the body text, spawn one button per option whose requirement passes.'),
    g('Walking the conversation', [
      ['event', 'Start Dialogue', 'NodeID = "Intro"'],
      ['fn', 'Get Data Table Row \u2192 S_DialogueNode', ''],
      ['fn', 'Set body text \u2022 clear the option box', ''],
      ['flow', 'ForEach Option \u2192 requirement met?', 'skip locked replies'],
      ['fn', 'Create option button \u2192 on click, walk to NextID', 'recursion via data'],
      ['flow', 'NextID is None \u2192 End Dialogue', 'the terminator']
    ], 'Adding a branch becomes adding a row. No blueprint gets recompiled to fix a typo in a line of dialogue.'),
    warn('An option pointing at a NextID that does not exist ends the conversation silently through Row Not Found. Validate the table on load in a development build: every NextID either exists or is None.'),
    k('Rows are nodes, options are edges, None is the exit.')
  ], ['dialogue', 'S_DialogueNode', 'NextID', 'requirement'])
]);

PLATE_PARTS.push([
  cal('p6_01', 'o6_bank', 'c6_bank', 2,
    'You request a deposit of 15 alloy. The pack holds 15, and the destination stack holds 12 of a 20 stack cap. How many actually move?',
    8, 0, 'items',
    'moved = min(requested 15, source 15, cap \u2212 dest = 20 \u2212 12 = 8) = 8',
    'The destination headroom is the binding constraint here. Compute all three before touching either side, or you will move more than the cap allows.'),

  mcq('p6_02', 'o6_bank', 'c6_bank', 2,
    'Why is the stash a Map from Row Name to Integer while the pack is an array of slots?',
    ['The stash has no arrangement to keep, so keyed access is simpler', 'Maps replicate to clients automatically, whereas arrays of structs do not', 'A map has no size limit, so the stash can hold unlimited item types', 'Arrays cannot store quantities, only references to the item rows'], 0,
    'Slots exist to create pressure through arrangement. The stash has no such pressure, so paying for order you never use just means walking the array for every lookup.'),

  bug('p6_03', 'o6_bank', 'c6_bank', 3,
    'Players report duplicating alloy by depositing into a full stash. Tap the step to move.',
    ['moved = min(requested, inPack, cap \u2212 inStash)', 'Add moved to the stash map', 'Remove moved from the pack array', 'Broadcast On Stash Changed'], 1,
    'The destination is written before the source is cleared. If anything interrupts between them the player keeps both copies. Subtract from the source first, always.'),

  cal('p6_04', 'o6_price', 'c6_price', 3,
    'Base value 200, reputation 40. Using buyPrice = base \u00d7 (1.35 \u2212 rep \u00d7 0.005), what does the vendor charge?',
    230, 1, 'scrap',
    '1.35 \u2212 (40 \u00d7 0.005) = 1.15  \u2192  200 \u00d7 1.15 = 230',
    'At zero reputation the same crate costs 270. Reputation is a discount track that stacks with every trade you make.'),

  mcq('p6_05', 'o6_widget', 'c6_widget', 2,
    'A stash screen shows twenty values through property bindings and the frame rate drops when it opens. Why?',
    ['Each binding is a function call evaluated every frame the widget is visible', 'Bindings force the entire widget tree to rebuild whenever any value changes', 'Bindings run on the render thread and block the game thread until they return', 'Bindings hold hard references that reload the item table on every access'], 0,
    'Bindings look free and cost a call per field per frame. Numbers that change twice a minute should be pushed by an event dispatcher, not pulled sixty times a second.'),

  ord('p6_06', 'o6_widget', 'c6_widget', 2,
    'Order an event-driven stash panel that never polls.',
    ['Event Construct fires on the widget', 'Bind Event to the On Stash Changed dispatcher', 'Build the list once from current data', 'The dispatcher fires after a real transfer', 'Clear children and rebuild the list'],
    [0, 1, 2, 3, 4],
    'Subscribe, draw once, then only redraw when something actually changed. Unbind on destruct so a dead widget is never called.'),

  mat('p6_07', 'o6_widget', 'c6_widget', 2,
    'Match each UI node to its job.',
    ['Create Widget', 'Add to Viewport', 'Widget Switcher', 'Format Text'],
    ['Builds an instance in memory', 'Puts an instance on screen', 'Shows one child at a time', 'Fills named placeholders'],
    [0, 1, 2, 3],
    'Create and Add are two steps on purpose: a widget can exist for a while before it is shown, or be added to a panel instead of the viewport.'),

  trc('p6_08', 'o6_dialog', 'c6_dialog', 2,
    'Trace this dialogue walk. The player has reputation 25 and picks the second option.',
    ['Row "Intro" \u2192 Options:', '  [0] "What do you buy?"  Next = Shop     Req = none', '  [1] "About the vault\u2026"  Next = Vault01  Req = rep \u2265 40', '  [2] "Nothing."          Next = None     Req = none'],
    ['Option 1 is not offered at all, since its requirement fails', 'Option 1 is shown greyed out and ends the conversation', 'Option 1 runs and the vault row loads with a warning', 'The whole row fails to load until reputation reaches 40'], 0,
    'Requirements are evaluated while building the option buttons, so a locked reply is simply never spawned. Whether the player can see that something is hidden is a design decision \u2014 both are common.'),

  dia('p6_09', 'o6_price', 'c6_price', 2,
    'Tune the undermarket trader: a 35 percent markup at zero standing, half a percent of that clawed back per reputation point, and alloy stacking to twenty in the stash.',
    [{ label: 'Base Markup', unit: '\u00d7', min: 1, max: 2, step: 0.05, target: 1.35, tol: 0.001 },
     { label: 'Rep Discount per Point', unit: '', min: 0, max: 0.02, step: 0.001, target: 0.005, tol: 0 },
     { label: 'Stash Stack Cap', unit: 'items', min: 5, max: 100, step: 5, target: 20, tol: 0 }],
    'A 35 percent markup is a multiplier of 1.35. Half a percent per point is 0.005, which at reputation 100 removes 0.5 \u2014 which is exactly why the clamp exists.'),

  mcq('p6_10', 'o6_widget', 'c6_widget', 2,
    'Why does a UI field take Text rather than String?',
    ['Text carries localisation and formatting data that a raw String cannot', 'Text is stored by reference, so passing it to a widget avoids a copy', 'String cannot be displayed at all and must be converted by the compiler', 'Text is immutable, which lets widgets cache it between frames safely'], 0,
    'Text is the localisable type with a formatting pipeline behind it. Building a sentence by gluing Strings survives exactly one language.')
]);

BOSS_PARTS.push({
  id: 'b6', act: 6, title: 'Contract: Undermarket Audit',
  intro: 'The trader has noticed the numbers do not add up, and suspects you. Ninety seconds a stage, two misses ends it.',
  seconds: 90,
  stages: [
    cal('b6_1', 'o6_price', 'c6_price', 3,
      'Reputation 80 on a base value of 150. Using sellPrice = base \u00d7 (0.65 + rep \u00d7 0.005), clamped to at most base \u00d7 0.95, what do you receive?',
      142, 1, 'scrap',
      '0.65 + (80 \u00d7 0.005) = 1.05, above the 0.95 clamp  \u2192  150 \u00d7 0.95 = 142.5 \u2192 142',
      'Without the clamp the vendor pays 157 for something it sells for less, and the loop prints scrap. Clamps are not decoration.'),
    bug('b6_2', 'o6_widget', 'c6_widget', 3,
      'The trade panel throws an accessed none error a few seconds after closing the stash. Tap the missing step.',
      ['Event Construct binds to On Stash Changed', 'The panel rebuilds its list on that event', 'Event Destruct never unbinds the dispatcher', 'Remove From Parent is called when closing'], 2,
      'The dispatcher still holds a reference to a widget that has been removed. Unbind on Event Destruct and the dead listener disappears with it.'),
    cal('b6_3', 'o6_bank', 'c6_bank', 3,
      'You withdraw 40 nanoweave. The stash holds 33, your pack has one stack at 4 of a cap of 10, and three free slots. How many reach the pack?',
      33, 0, 'items',
      'Headroom = 6 in the open stack + 3 free slots \u00d7 10 = 36  \u2192  moved = min(40, 33, 36) = 33',
      'Two of the three limits bind at once here. Compute the destination headroom across partial stacks AND empty slots before you move anything.'),
    mcq('b6_4', 'o6_dialog', 'c6_dialog', 3,
      'A dialogue option points at NextID "Vault02", which no longer exists in the table. What does the player see?',
      ['The conversation ends silently, because the row lookup simply fails', 'A visible error message generated by the dialogue system at runtime', 'The previous node again, since the walker falls back one step', 'The first row of the table, which the lookup returns as a default'], 0,
      'Get Data Table Row takes the Row Not Found path and the walker has nowhere to go. That is why a development-build validation pass over every NextID pays for itself immediately.')
  ]
});

/* ============================ ACT 7 ============================ */
CODEX_PARTS.push([
  cx('c7_save', 7, 'SaveGame Serialization', 'o7_save', [
    p('A SaveGame is a plain object with variables on it. You create one, copy the facts you care about into it, and hand it to the engine to write. Loading is the same trip in reverse. Nothing about your live actors is captured automatically.'),
    n('Create Save Game Object', 'exec', [['Save Game Class', 'Class', 'in'], ['Return Value', 'Save Game', 'out']], 'Make a fresh one when saving. Reusing a loaded object carries stale fields you thought you had cleared.'),
    n('Async Save Game to Slot', 'exec', [['Save Game Object', 'Save Game', 'in'], ['Slot Name', 'String', 'in'], ['User Index', 'Integer', 'in'], ['Completed', 'Delegate', 'out']], 'The synchronous version blocks the game thread. On a stash of hundreds of stacks that is a visible hitch on console and mobile.'),
    h('Save data, never live objects'),
    tb(['Do not save', 'Save instead'], [
      ['An Actor reference', 'Its class plus its transform'],
      ['A Data Table row struct', 'The Row Name'],
      ['A widget or component', 'Nothing \u2014 rebuild it on load'],
      ['A computed level', 'The total XP it came from']
    ]),
    warn('An actor reference written to disk is meaningless the moment the level reloads. Rebuild from data on load; that is the entire discipline.'),
    p('Put a SaveVersion integer in the object from day one. When the format changes, load reads the old version, migrates the fields it understands, and writes back the new one. Without it, your only migration tool is deleting everyone\u2019s progress.'),
    g('Save pipeline', [
      ['event', 'On Extract Complete', ''],
      ['fn', 'Does Save Game Exist \u2192 slot', 'branch on first run'],
      ['fn', 'Create Save Game Object', 'SG_RaiderProfile'],
      ['fn', 'Copy stash map, skill XP, gear rows, version', 'data only'],
      ['fn', 'Async Save Game to Slot \u2192 Completed', 'toast on success']
    ], 'Save on extraction and on quit, not every time a value changes. Writes are expensive and losing one deployment is a survivable failure.'),
    k('Fresh object, data only, versioned, written asynchronously.')
  ], ['SaveGame', 'slot', 'Async Save Game to Slot', 'serialization', 'SaveVersion']),

  cx('c7_wp', 7, 'World Partition and Data Layers', 'o7_wp', [
    p('A sixty-four square kilometre wasteland cannot live in memory at once. World Partition cuts the map into a grid of cells and loads only the cells near a streaming source \u2014 normally the player. You do not place streaming volumes; the grid does it for you.'),
    tb(['Concept', 'What it does'], [
      ['Cell size', 'Grid resolution; smaller means finer streaming, more cells'],
      ['Loading range', 'How far from the source cells are pulled in'],
      ['One File Per Actor', 'Each actor is its own file, so two people can edit one map'],
      ['HLOD', 'A cheap merged stand-in shown for unloaded distance'],
      ['Data Layer', 'A logical grouping you can toggle independently of distance']
    ]),
    h('Data layer runtime states'),
    tb(['State', 'In memory', 'Visible and ticking'], [['Unloaded', 'No', 'No'], ['Loaded', 'Yes', 'No'], ['Activated', 'Yes', 'Yes']]),
    p('Loaded but not activated is the useful middle. A raid variant of the depot can be resident and silent, then activated the instant the contract begins, with no streaming hitch at the moment it matters.'),
    n('Set Data Layer Runtime State', 'exec', [['Data Layer', 'Asset', 'in'], ['State', 'Enum', 'in'], ['Recursive', 'Boolean', 'in']], 'Server authoritative in multiplayer. Drive it from the game mode, not from a pawn.'),
    warn('World Partition streams by distance to the streaming source, not by what the camera can see. A long sight line does not load anything: that is what HLODs are for.'),
    k('Distance streams cells. Data layers stream intent. Preload as Loaded, flip to Activated on cue.')
  ], ['World Partition', 'cell', 'streaming source', 'HLOD', 'data layer', 'runtime state']),

  cx('c7_input', 7, 'Enhanced Input Contexts', 'o7_input', [
    p('Enhanced Input replaces the old project-settings key list with two assets. An Input Action is the verb \u2014 IA_Fire, IA_Move \u2014 with a value type. An Input Mapping Context is the keyboard: a set of key-to-action bindings that can be added or removed at runtime.'),
    tb(['Piece', 'Example', 'Note'], [
      ['Input Action', 'IA_Move (Axis2D)', 'Value type decides the event pin'],
      ['Mapping Context', 'IMC_OnFoot, IMC_Menu', 'Added with a priority integer'],
      ['Trigger', 'Pressed, Hold, Tap, Chorded', 'Hold 0.4 s is your crouch-toggle'],
      ['Modifier', 'Negate, Swizzle, Dead Zone', 'Swizzle maps W/S onto the Y axis']
    ]),
    p('Contexts are added through the Enhanced Input Local Player Subsystem with a priority. Higher priority wins a contested key, which is how a vehicle context can steal WASD from the on-foot context without either one knowing the other exists.'),
    g('Entering a vehicle', [
      ['event', 'On Enter Vehicle', ''],
      ['fn', 'Get Enhanced Input Local Player Subsystem', 'from the controller'],
      ['fn', 'Remove Mapping Context (IMC_OnFoot)', 'or it keeps firing'],
      ['fn', 'Add Mapping Context (IMC_Vehicle, priority 1)', ''],
      ['flow', 'On Exit \u2192 reverse both calls', 'symmetry is the rule']
    ], 'Every Add needs a matching Remove. Contexts stack, and a forgotten one means the raider sprints while the truck accelerates.'),
    warn('Adding the same context twice does not double anything, but forgetting to remove the old one does: two contexts both mapping W will fire two events from one key press.'),
    k('Actions are verbs, contexts are keyboards, priority settles the arguments.')
  ], ['Enhanced Input', 'Input Action', 'Mapping Context', 'trigger', 'modifier', 'priority']),

  cx('c7_perf', 7, 'The Frame Budget', 'o7_perf', [
    p('Sixty frames a second means every frame must finish in 16.67 milliseconds \u2014 game thread, render thread, everything. Optimisation is not a vibe; it is arithmetic against that number.'),
    f('budget = 1000 \u00f7 targetFPS ms          60 fps \u2192 16.67 ms   30 fps \u2192 33.3 ms', 'Write the budget on the wall before you start profiling. Every system gets a slice of it.'),
    h('Tick is the usual thief'),
    p('Three hundred drones each costing 0.04 ms is 12 ms of your 16.67 spent before anything is drawn. The fix is not to make each drone faster; it is to stop ticking the ones nobody can see.'),
    n('Set Actor Tick Interval', 'exec', [['Target', 'Actor', 'in'], ['Tick Interval', 'Float', 'in']], 'Seconds between ticks. 0 means every frame. 0.25 means four times a second, which is invisible at distance and sixteen times cheaper at 60 fps.'),
    tb(['Band', 'Distance', 'Tick interval', 'Effect'], [
      ['Near', '< 3000 uu', '0.0 (every frame)', 'Full fidelity'],
      ['Mid', '3000\u201310000', '0.1', '10 Hz, still smooth enough'],
      ['Far', '10000\u201330000', '0.5', 'Coarse patrol only'],
      ['Distant', '> 30000', 'Tick disabled', 'Frozen until approached']
    ]),
    p('Anything driven by Tick must already be Delta Seconds correct \u2014 which it is, because Act 1 made you do that. Delta Seconds is the interval, so a throttled actor still moves at the right speed; it just updates less often.'),
    warn('Do not evaluate the distance bands on Tick for every actor, or the throttling costs what it saves. Run one manager on a 0.5 s timer that walks the list and assigns intervals.'),
    k('Budget in milliseconds, tick in bands, and let Delta Seconds keep the maths honest.'),
    sim('budget')
  ], ['frame budget', 'Set Actor Tick Interval', 'tick band', 'profiling'])
]);

PLATE_PARTS.push([
  mcq('p7_01', 'o7_save', 'c7_save', 2,
    'Which of these belongs in a SaveGame object?',
    ['The row name of the equipped rifle and its current durability', 'A reference to the rifle actor currently held by the raider', 'The weapon widget so the HUD can be restored exactly as it was', 'The item struct pulled from the data table when it was picked up'], 0,
    'Save keys and numbers. An actor reference is meaningless after a level reload, and a copied data table struct freezes stats that a patch later changes.'),

  cal('p7_02', 'o7_perf', 'c7_perf', 2,
    'You are targeting 60 frames per second. How many milliseconds does one frame get, to two decimal places?',
    16.67, 0.02, 'ms',
    'budget = 1000 \u00f7 60 = 16.67 ms',
    'Everything shares that number: game thread, render thread, GPU. A system that takes 4 ms has taken a quarter of your frame.'),

  cal('p7_03', 'o7_perf', 'c7_perf', 3,
    'Three hundred drones each cost 0.04 ms per tick. At 60 fps, how many milliseconds per frame do they consume while all ticking every frame?',
    12, 0.1, 'ms',
    '300 \u00d7 0.04 = 12 ms per frame, out of a 16.67 ms budget',
    'Seventy-two percent of the frame on AI nobody is looking at. Throttling the far band to 0.5 s cuts most of it without touching a single behavior tree.'),

  ord('p7_04', 'o7_save', 'c7_save', 2,
    'Order the save pipeline for an extraction.',
    ['Create Save Game Object of class SG_RaiderProfile', 'Write the save version integer', 'Copy the stash map, skill XP and gear row names', 'Async Save Game to Slot', 'Handle the Completed delegate and confirm on the HUD'],
    [0, 1, 2, 3, 4],
    'Fresh object, version first so a migration can read it, data second, then an asynchronous write whose completion you actually acknowledge.'),

  mcq('p7_05', 'o7_wp', 'c7_wp', 3,
    'A raid variant of the depot must appear the instant a contract starts, with no streaming hitch. What is the plan?',
    ['Keep its data layer Loaded, then set it to Activated on the cue', 'Keep its data layer Activated and hide the actors until the cue', 'Reduce the cell size around the depot so it streams in faster', 'Place the raid actors outside World Partition so they never unload'], 0,
    'Loaded means resident but silent; Activated makes it visible and ticking. The expensive part is the load, so pay for it early and let the cue be a state flip.'),

  mat('p7_06', 'o7_input', 'c7_input', 2,
    'Match each Enhanced Input piece to what it is.',
    ['Input Action', 'Mapping Context', 'Trigger', 'Modifier'],
    ['A verb with a value type', 'A swappable set of bindings', 'A rule for when it fires', 'Reshapes the raw value'],
    [0, 1, 2, 3],
    'Actions are what the game understands, contexts are what the hardware sends, and triggers and modifiers translate between them without a line of graph logic.'),

  bug('p7_07', 'o7_input', 'c7_input', 3,
    'On entering a vehicle the raider sprints while the truck accelerates. Tap the missing step.',
    ['Get Enhanced Input Local Player Subsystem from the controller', 'Add Mapping Context IMC_Vehicle with priority 1', 'Remove Mapping Context IMC_OnFoot is never called', 'Possess the vehicle pawn with the player controller'], 2,
    'Contexts stack. Two contexts mapping W both fire, so one key drives two pawns. Every Add needs a matching Remove, on both directions of the transition.'),

  dia('p7_08', 'o7_perf', 'c7_perf', 3,
    'Set the throttling bands: full fidelity inside thirty metres, ten updates a second out to a hundred, and two a second beyond that.',
    [{ label: 'Near band tick interval', unit: 's', min: 0, max: 1, step: 0.05, target: 0, tol: 0 },
     { label: 'Mid band tick interval', unit: 's', min: 0, max: 1, step: 0.05, target: 0.1, tol: 0 },
     { label: 'Far band tick interval', unit: 's', min: 0, max: 2, step: 0.05, target: 0.5, tol: 0 }],
    'Ten a second is an interval of 0.1 s; two a second is 0.5 s. Zero means every frame, which is what you want only where the player can see the difference.'),

  trc('p7_09', 'o7_wp', 'c7_wp', 2,
    'Trace this streaming setup. The raider is 45000 uu from the depot with a 25600 uu loading range.',
    ['Depot cells: outside loading range', 'DL_DepotRaid runtime state = Loaded', 'HLOD proxy for the region = visible', 'Player advances to 20000 uu \u2192 ?'],
    ['Cells stream in and the HLOD proxy is swapped out for them', 'The data layer must be re-added before cells will stream', 'Nothing changes until the state is set to Activated by script', 'The HLOD proxy stays visible on top of the streamed cells'], 0,
    'Distance streams cells; that is automatic. The data layer state is a separate axis controlling whether its actors are silent or live. HLODs exist precisely to cover the gap while cells are out.'),

  mcq('p7_10', 'o7_save', 'c7_save', 2,
    'Why use Async Save Game to Slot rather than the synchronous version?',
    ['The synchronous node blocks the game thread until the write finishes', 'The synchronous node cannot write more than one slot per session', 'Async compresses the file, so large stashes take far less space', 'Async is the only version that can be called from an event graph'], 0,
    'A large profile written synchronously is a visible hitch, worst on console and mobile storage. Async hands you a Completed delegate to confirm on afterwards.')
]);

BOSS_PARTS.push({
  id: 'b7', act: 7, title: 'Operation Gold Master',
  intro: 'One map, sixty-four square kilometres, a locked frame budget and a client on the line. Ship it. Ninety seconds a stage, two misses ends it.',
  seconds: 90,
  stages: [
    cal('b7_1', 'o7_perf', 'c7_perf', 3,
      'Four hundred drones cost 0.05 ms per tick. Three hundred of them move to a 0.5 s interval at 60 fps, contributing 0.05 ms only on the frames they tick. What is the new average cost per frame, in ms?',
      5.5, 0.1, 'ms',
      'Near 100 \u00d7 0.05 = 5.0 ms  \u2022  Far 300 ticks per second \u00d7 2 = 600 ticks/s \u00f7 60 fps = 10 ticks per frame \u00d7 0.05 = 0.5 ms  \u2192  5.5 ms',
      'Twenty ms becomes 5.5 without touching a behavior tree. Throttling by band is the highest return per hour of work in the whole optimisation pass.'),
    ord('b7_2', 'o7_save', 'c7_save', 3,
      'Order a load that survives a format change.',
      ['Does Save Game Exist for the slot', 'Async Load Game from Slot', 'Read the save version integer', 'Migrate any fields the old version lacked', 'Rebuild the pack and stash from row names'],
      [0, 1, 2, 3, 4],
      'Check, load, read the version, migrate, then rebuild live state from data. Skipping the version read is how a patch wipes every profile in the field.'),
    bug('b7_3', 'o7_wp', 'c7_wp', 3,
      'Frame times spike hard whenever the raider crosses a particular ridge. Tap the likely cause.',
      ['Cell size is small, so many cells stream at once on the crossing', 'HLOD proxies are generated for the region beyond the ridge', 'The data layer for that region sits at Loaded rather than Activated', 'Loading range is larger than the distance across the valley'], 0,
      'Too fine a grid turns one crossing into dozens of simultaneous loads. Larger cells stream less often in bigger pieces; it is a tuning trade, not a bug with a single right answer.'),
      mcq('b7_4', 'o7_input', 'c7_input', 3,
      'Aiming down sights must remap the look axis to a slower sensitivity without touching the on-foot bindings. What ships?',
      ['A second context added at higher priority while aiming, removed on release', 'A branch in the look event that multiplies the value while a flag is set', 'A modifier added to the existing action at runtime and then removed', 'A separate input action bound to the same key with a hold trigger'], 0,
      'Contexts are made for exactly this: add IMC_ADS at higher priority, let it win the look binding, remove it on release. The branch works but scatters input policy through gameplay code.')
  ]
});

/* ---------- assembly ---------- */
export const CODEX = CODEX_PARTS.flat();
export const BOSSES = BOSS_PARTS;

const bossIds = new Set(BOSSES.flatMap(b => b.stages.map(s => s.id)));
export const PLATES = PLATE_PARTS.flat().map((pl, i) => ({ ...pl, weight: pl.w, boss: false }));
export const BOSS_PLATES = BOSSES.flatMap(b => b.stages.map(s => ({ ...s, weight: s.w, boss: true })));
for (const a of ACTS) {
  let t = 0;
  for (const pl of PLATES) if (pl.act === a.num) pl.tier = ++t;
}
for (const b of BOSSES) b.stages = b.stages.map(s => BOSS_PLATES.find(x => x.id === s.id));
export const ALL_PLATES = PLATES.concat(BOSS_PLATES);
export const ACT_TITLES = Object.fromEntries(ACTS.map(a => [a.num, a.title]));
export const OBJECTIVES = Object.fromEntries(ACTS.flatMap(a => a.objectives.map(o => [o.id, o.name])));
export const GLOSSARY = (() => {
  const m = {};
  for (const c of CODEX) for (const d of c.defines) if (!(d in m)) m[d] = c.id;
  return m;
})();
void bossIds;

/* ============================ GLOSSARY TERMS ============================
   Tappable definitions. `c` is the codex entry that teaches the term in full,
   which also fixes the act at which the term becomes legal to use. */
const T = (t, c, d, aka) => ({ t, c, d, aka: aka || [] });

export const TERMS = [
  /* --- act 1: the vocabulary everything else is built from --- */
  T('Blueprint', 'c1_space', 'Unreal\u2019s visual scripting. Instead of typing code you drag boxes onto a canvas and connect them with wires. A Blueprint is also the asset itself \u2014 the file that holds one object\u2019s logic, variables and components.', ['Blueprints']),
  T('node', 'c1_space', 'One box in a Blueprint graph: a single operation such as "get this value", "add these two numbers", or "move this actor". Wires carry execution order and data between nodes.', ['nodes']),
  T('execution wire', 'c1_space', 'The white line running between nodes. It answers one question: what happens next. Data wires are the coloured ones; they carry values, not order.', ['exec wire', 'execution pin', 'exec pin']),
  T('pin', 'c1_space', 'A connection point on the edge of a node. Input pins on the left, outputs on the right. The colour of a pin tells you its type \u2014 green float, gold vector, blue object, white execution.', ['pins']),
  T('actor', 'c1_space', 'Anything that can be placed in a level: a crate, a light, a door, an enemy. If it exists in the world and has a position, it is an actor.', ['actors']),
  T('pawn', 'c1_input', 'An actor a player or an AI can possess and drive. A Character is a pawn with a capsule, a skeletal mesh and a movement component already bolted on.', ['pawns', 'Character']),
  T('vector', 'c1_space', 'Three numbers: X, Y and Z. Sometimes it means a position (where a thing is), sometimes a direction (which way it points). The node you plug it into decides which.', ['vectors']),
  T('unit vector', 'c1_space', 'A vector whose length is exactly 1, used to mean "direction only, no distance". Multiply it by a number of centimetres and you get an offset.'),
  T('unreal unit', 'c1_space', 'The engine\u2019s length unit. One uu is one centimetre, so a three metre gap is 300. Every distance you type is centimetres unless the pin says otherwise.', ['unreal units', 'uu']),
  T('world space', 'c1_space', 'Measured from the map\u2019s own origin, which never moves. "Forty metres north of the origin" is a world space idea.'),
  T('local space', 'c1_space', 'Measured from an actor\u2019s own pivot, so it rotates when the actor rotates. "Ten centimetres in front of my nose" is a local space idea.'),
  T('rotator', 'c1_arm', 'Three numbers describing an orientation: Pitch (nose up/down), Yaw (turn left/right) and Roll (tilt). Unreal uses rotators where other engines use quaternions, because they are readable.', ['rotators', 'Pitch', 'Yaw', 'Roll']),
  T('Event Tick', 'c1_interp', 'An event that fires once for every frame the game draws. Great for smooth visual things. A poor choice for rules, because the number of frames per second changes from device to device.', ['Tick']),
  T('Delta Seconds', 'c1_interp', 'How long the previous frame took, in seconds \u2014 about 0.0167 at 60 fps. Multiply a per-second rate by it and you get the correct slice for this one frame, on any hardware.', ['Delta Time', 'delta time']),
  T('interpolation', 'c1_interp', 'Easing a value toward a target instead of snapping to it. Each frame you move part of the way there, so 0 \u2192 100 becomes 20, 36, 48.8, 59 \u2026 That gradual approach is what makes cameras, zoom and turret aim feel like objects instead of teleports.', ['interp', 'interps', 'interpolate', 'interpolated', 'interpolating', 'FInterp To', 'VInterp To', 'RInterp To', 'FInterpTo', 'RInterpTo', 'VInterpTo']),
  T('Interp Speed', 'c1_interp', 'How aggressively an interpolation closes the remaining gap, roughly "times per second". Speed 10 settles in about a tenth of a second. Zero or less is a trap: the node returns the target immediately instead of freezing.'),
  T('clamp', 'c1_interp', 'Forcing a number to stay inside a range. clamp(x, 0, 1) turns anything below zero into zero and anything above one into one. Most gameplay bugs involving negative speed or infinite money are a missing clamp.', ['clamped', 'clamping']),
  T('Spring Arm', 'c1_arm', 'A boom that holds the third-person camera at a distance behind the character, pulls it in when a wall gets in the way, and can lag behind for weight. The camera is parented to the end of it, never to the character directly.', ['spring arm', 'boom']),
  T('field of view', 'c1_input', 'How wide an angle the camera sees, in degrees. Narrower means more magnified: dropping from 90\u00b0 to 45\u00b0 is roughly a 2\u00d7 zoom. Aiming down sights is a field of view change and nothing more.', ['FOV', 'ADS']),
  T('control rotation', 'c1_arm', 'Where the player is looking, held by the controller rather than by the body. The camera boom reads it so the view can orbit while the mesh stays put.'),

  /* --- act 2 --- */
  T('timer', 'c2_tick', 'A callback scheduled in world seconds: "run this in 2.4 seconds", optionally looping. Unlike Tick it is independent of frame rate, and it can be cancelled with the handle it returns.', ['timers']),
  T('Timer Handle', 'c2_tick', 'The receipt a timer gives you. Store it, or you can never stop the timer \u2014 which is how a weapon keeps firing after the player has holstered it.'),
  T('latent', 'c2_tick', 'A node that spans multiple frames rather than finishing immediately, such as Delay or Move To. Latent nodes cannot be used inside Functions, only in event graphs and macros.', ['Delay']),
  T('trace', 'c2_trace', 'A maths query fired into the world along a line or shape, asking what it hits. It answers this instant, with no travelling object involved.', ['traces', 'line trace', 'Line Trace By Channel']),
  T('hitscan', 'c2_trace', 'A weapon that hits the moment you pull the trigger, implemented with a trace. No travel time, no drop, no leading the target.'),
  T('Hit Result', 'c2_trace', 'The struct a trace fills in: whether it blocked, where it hit, the surface normal, which actor and which bone. Break it open to get at the parts.'),
  T('projectile', 'c2_trace', 'An actor that physically travels through the world and reports its own collisions. It costs more than a trace, but it is the only way to get visible travel time, drop and arcs.', ['projectiles']),
  T('time of flight', 'c2_ball', 'How long a projectile takes to reach the target: distance divided by muzzle speed. Every other ballistic number \u2014 drop, lead \u2014 falls out of this one value.'),
  T('drop', 'c2_ball', 'How far gravity pulls a round below the line of sight before it arrives. Half of gravity times the flight time squared, so doubling the range quadruples the holdover.'),
  T('lead', 'c2_ball', 'Aiming ahead of a moving target by their velocity multiplied by the time of flight. A turret solving where you will be is doing exactly this.', ['leading']),
  T('recoil pattern', 'c2_ball', 'A fixed list of per-shot aim offsets with a little random jitter on top. Fixed means a player can learn it; pure randomness cannot be learned and reads as unfair.'),
  T('struct', 'c2_dmg', 'A labelled bundle of values travelling down one wire, such as an item with a name, a weight and a value. Make builds one, Break splits it back into parts.', ['structs']),
  T('Apply Damage', 'c2_dmg', 'The node an attacker calls to send a raw damage number to a victim. The victim receives it on Event AnyDamage and applies its own shields and armour \u2014 which keeps the rules in one place.', ['Event AnyDamage']),
  T('mitigation', 'c2_dmg', 'Turning raw incoming damage into the smaller number that actually reaches health. Shields absorb first, armour reduces what is left, and the order is not optional.'),
  T('Trace Complex', 'c2_trace', 'A trace option that tests the detailed render mesh, triangle by triangle, instead of the cheap collision shape. Precise, expensive, and wrong for a twelve-pellet shotgun.'),

  /* --- act 3 --- */
  T('Data Table', 'c3_struct', 'A spreadsheet asset the game reads at runtime. Each row is one item, one weapon, one line of dialogue \u2014 so a designer can rebalance without touching a single node.', ['Data Tables', 'DT_Items']),
  T('Row Name', 'c3_struct', 'The unique key of a Data Table row, and the id you store everywhere else. It is an FName, so case matters and a typo produces silence rather than an error.', ['FName']),
  T('array', 'c3_slots', 'An ordered list of values. The first entry is index 0, so a 28 slot pack runs 0 to 27 and Last Index is always Length minus one.', ['arrays']),
  T('index', 'c3_slots', 'A position in an array, counted from 0. Off-by-one here produces an unreachable last slot or a silent read past the end.', ['indices', 'zero-indexed', '0-indexed']),
  T('stack', 'c3_slots', 'One slot holding several of the same item, up to a stack cap. Moving items is always "the smallest of what was asked, what exists, and what fits".', ['stacks', 'stack cap']),
  T('encumbrance', 'c3_weight', 'A carry-weight limit running alongside the slot limit. Slots restrict variety, weight restricts mass, and the tension between them is the whole raider decision.', ['free allowance', 'carry weight', 'encumbered']),
  T('experience curve', 'c3_xp', 'The rising cost of each level. This game uses the classic skilling table where level 2 costs 83 and level 99 costs 13,034,431, with half of that total in the final ten levels.', ['XP curve', 'xp curve']),
  T('threshold', 'c3_xp', 'The total experience required to reach a given level. Precompute the whole table once, then find a level by walking it \u2014 far simpler than inverting the formula.', ['thresholds']),

  /* --- act 4 --- */
  T('interface', 'c4_iface', 'A list of function names with no bodies, that any blueprint can promise to implement. Call it once and every crate, door and drum answers in its own way \u2014 without the caller knowing what any of them are.', ['interfaces', 'Blueprint Interface', 'BPI_Interactable']),
  T('polymorphism', 'c4_iface', 'One call, many implementations, with the receiver choosing which body runs. It is the reason an interface replaces a chain of "is it this class? is it that class?" checks.'),
  T('cast', 'c4_iface', 'Asking "is this object of that specific class", and getting typed access if so. Useful for things you already own; a hard reference trap when used on a dozen unrelated props from one shared handler.', ['casting', 'casts', 'Cast To']),
  T('hard reference', 'c4_iface', 'A direct link from one asset to another that drags the target into memory whenever the referrer loads. Twelve casts in an input handler means twelve prop classes loaded before the player touches anything.'),
  T('enum', 'c4_enum', 'A named list of mutually exclusive states, such as Idle / Harvesting / Depleted / Locked. One variable, one value, and no way to represent nonsense like harvesting-while-depleted.', ['enums', 'Enumeration', 'E_NodeState']),
  T('state machine', 'c4_enum', 'A design where an object is always in exactly one state, and legal transitions between states are drawn out in advance. Every arrow you did not draw is a bug you never had to fix.'),
  T('overlap', 'c4_overlap', 'A collision event fired when two volumes pass through each other rather than blocking. Both components must have Generate Overlap Events on, and their responses must be Overlap, or nothing happens and nothing warns.', ['overlaps', 'overlapping']),
  T('dot product', 'c4_overlap', 'A single number describing how aligned two directions are: 1 is dead ahead, 0 is ninety degrees off, \u22121 is behind. It is the cheap answer to "which of these am I actually looking at".'),
  T('normalize', 'c4_overlap', 'Shrinking a vector to length 1 while keeping its direction. Do it before a dot product, or the answer is scaled by distance and stops meaning alignment.', ['normalized', 'normalise']),
  T('extraction gate', 'c4_gate', 'A volume you must stand in while a bar fills. All the tension is in the fact that it can be interrupted, which is why it verifies continuously instead of trusting the first overlap.'),

  /* --- act 5 --- */
  T('Behavior Tree', 'c5_bt', 'An enemy\u2019s decision structure, read left to right as a priority list. It replaces a pile of branches on Tick with something you can look at and understand.', ['behavior tree', 'behaviour tree', 'BT']),
  T('Blackboard', 'c5_bt', 'The shared memory a behavior tree reads and writes: TargetActor, LastKnownLocation, a stance enum. If a decision depends on it, it belongs here.', ['blackboard']),
  T('Selector', 'c5_bt', 'A composite that tries its children left to right until one succeeds \u2014 "engage, else investigate, else patrol". Its child order IS your priority system.'),
  T('Sequence', 'c5_bt', 'A composite that runs its children left to right until one fails \u2014 "move there, then face, then fire". One failure stops the whole thing dead.'),
  T('decorator', 'c5_bt', 'A condition attached to a branch that decides whether it may run. By default it is only checked on entry; Observer Aborts is what makes it keep watching.', ['decorators', 'Observer Aborts']),
  T('service', 'c5_bt', 'A small job attached to a branch that ticks on an interval while that branch is active \u2014 usually keeping a blackboard key up to date.', ['services']),
  T('task', 'c5_bt', 'A leaf of a behavior tree that actually does something and reports success or failure. A custom one that never calls Finish Execute hangs the tree silently.', ['tasks']),
  T('AI Perception', 'c5_perc', 'The component that turns the world into stimuli an AI can react to: sight, hearing, damage. Sight is a cone plus two radii, and a target with no team counts as neutral \u2014 which is off by default.', ['perception', 'stimulus', 'affiliation']),
  T('hysteresis', 'c5_perc', 'Deliberately making it harder to leave a state than to enter it, so things stop flickering on the boundary. Lose Sight Radius is larger than Sight Radius for exactly this reason.'),
  T('EQS', 'c5_eqs', 'Environment Query System. Behavior trees decide what to do; EQS decides where. It scatters candidate points, filters the illegal ones, scores the rest and hands back the winner.', ['Environment Query', 'environment query']),
  T('threat heat', 'c5_turret', 'One number remembering how loud you have been. Noisy acts add to it, time removes from it, and thresholds change what the zone sends after you.', ['heat', 'decay']),

  /* --- act 6 --- */
  T('Map', 'c6_bank', 'A container of key/value pairs \u2014 here, item row name to quantity. Direct lookup by key, no ordering to maintain, which is exactly what a stash needs and a slot pack does not.', ['maps']),
  T('event dispatcher', 'c6_widget', 'A broadcast one object sends and any number of others listen for. It replaces polling: the stash announces a change once, and every open panel redraws itself.', ['dispatcher', 'dispatchers', 'Bind Event']),
  T('Widget', 'c6_widget', 'A piece of user interface built in UMG \u2014 a panel, a button, a text block. Create Widget builds one in memory; Add to Viewport is what actually puts it on screen.', ['widgets', 'UMG', 'Widget Switcher']),
  T('property binding', 'c6_widget', 'A function wired to a UI field that re-evaluates every single frame the widget is visible. Fine for a prototype, expensive by the twentieth field, and always replaceable by an event dispatcher.', ['binding', 'bindings']),
  T('Text', 'c6_widget', 'The localisable, formattable string type that UI fields take. String is the raw comparable one. Building a sentence by gluing Strings together survives exactly one language.', ['Format Text']),
  T('reputation', 'c6_price', 'A standing value with a vendor that moves prices: buy cheaper, sell dearer. Clamp both ends or high standing eventually lets a player buy and resell the same crate for profit.', ['rep']),
  T('spread', 'c6_price', 'The gap between what a vendor charges and what it pays. It is the vendor\u2019s margin, and shrinking it with reputation is a progression track of its own.'),

  /* --- act 7 --- */
  T('SaveGame', 'c7_save', 'A plain object you copy facts onto and hand to the engine to write to a slot. Nothing about your live actors is captured automatically \u2014 you save data and rebuild the world from it.', ['save game', 'Save Game']),
  T('serialization', 'c7_save', 'Turning live objects into flat data that can be written to disk and read back later. The discipline is simple: store row names, numbers and transforms, never references to things that will not exist next launch.', ['serialise', 'serialize']),
  T('slot', 'c7_save', 'A named save file. Does Save Game Exist checks one, Async Save Game to Slot writes one, and User Index separates local players.'),
  T('World Partition', 'c7_wp', 'The system that cuts an enormous map into a grid and loads only the cells near the player. You do not place streaming volumes any more; distance to a streaming source does it for you.', ['world partition']),
  T('data layer', 'c7_wp', 'A logical grouping of actors you can load and activate independently of distance. Loaded but not activated is the useful middle: resident and silent, ready to flip live with no hitch.', ['data layers', 'Data Layer']),
  T('HLOD', 'c7_wp', 'A cheap merged stand-in shown for parts of the world that are unloaded, so a long sight line still has something in it. Hierarchical Level of Detail.', ['HLODs']),
  T('Enhanced Input', 'c7_input', 'Unreal\u2019s input system, split into Input Actions (the verbs) and Mapping Contexts (swappable keyboards). Contexts stack by priority, which is how a vehicle steals WASD from the on-foot bindings.', ['Input Action', 'Mapping Context', 'IMC_OnFoot']),
  T('frame budget', 'c7_perf', 'The milliseconds one frame is allowed to take: 16.67 at 60 fps, 33.3 at 30. Optimisation is arithmetic against that number, not a feeling.', ['frames per second', 'fps', 'frame time', 'frame times']),
  T('tick interval', 'c7_perf', 'Seconds between an actor\u2019s ticks. Zero means every frame; 0.25 means four times a second and sixteen times cheaper. Throttling distant actors by band is the cheapest large win in the engine.', ['Set Actor Tick Interval', 'tick band', 'tick bands', 'throttle', 'throttling', 'throttled']),
  T('profiling', 'c7_perf', 'Measuring where the frame actually goes, instead of guessing. Every claim in an optimisation pass should have a millisecond number attached to it.'),

  /* --- vocabulary that shows up everywhere but belongs to one entry --- */
  T('Character Movement Component', 'c1_input', 'The component that turns intent into motion: you feed it a direction and a scale, and it applies acceleration, friction, gravity, stepping and collision for you. You never set a character\u2019s location directly.', ['movement component', 'Add Movement Input', 'Max Walk Speed']),
  T('rate of fire', 'c2_tick', 'How often a weapon may fire, expressed either as rounds per minute or as whole combat cycles. 600 RPM is one round every 0.1 seconds; a 4-cycle rifle at 0.6 s per cycle is one every 2.4.', ['rounds per minute', 'RPM', 'fire rate', 'fire cycle']),
  T('gravity scale', 'c2_trace', 'A multiplier on how hard gravity pulls a projectile down. 1 is normal world gravity and gives you an arc; 0 makes the round fly perfectly straight, which is what a laser bolt is.', ['Projectile Gravity Scale']),
  T('armour', 'c2_dmg', 'A defence value that scales incoming damage down by a percentage rather than absorbing a flat amount, so it never reaches total immunity. Shields are the opposite: they soak a fixed pool and are spent first.', ['armor', 'shield', 'shields']),
  T('stash', 'c6_bank', 'The bunker store, as opposed to the pack you carry. It has no arrangement to preserve, so it is a map of item to quantity rather than a grid of slots \u2014 and every transfer into or out of it is the same three-way minimum.', ['stashes']),
  T('migration', 'c7_save', 'Reading an old save format and upgrading it to the current one on load. It costs you a version integer written from day one; skipping it means your only tool for a format change is wiping everyone\u2019s progress.', ['migrate', 'save version', 'SaveVersion']),
  T('runtime state', 'c7_wp', 'What a data layer is currently doing: Unloaded (not in memory), Loaded (in memory but silent) or Activated (visible and ticking). Preloading as Loaded and flipping to Activated on cue is how you avoid a hitch at the dramatic moment.', ['Activated']),
  T('cell', 'c7_wp', 'One square of the World Partition grid. Streaming happens a cell at a time, so smaller cells mean finer granularity and many more simultaneous loads when the player crosses a boundary.', ['cells', 'cell size'])
];

export const TERM_BY_KEY = (() => {
  const m = {};
  for (const t of TERMS) for (const k of [t.t, ...t.aka]) m[k.toLowerCase()] = t;
  return m;
})();
export const TERM_KEYS = Object.keys(TERM_BY_KEY).sort((a, b) => b.length - a.length);

// Turkey Run: Escape the Farm — shared tuning and stage constants.
// One file, one job: every number the game balances on lives here so the
// rest of the code reads as intent, not magic numbers.

export const VIEW = { width: 1280, height: 720 };

export const TURKEY = {
  radius: 40, // bigger bird: it must read at a glance on a shrunk contact sheet
  walkSpeed: 265,
  dashSpeed: 560,
  dashTime: 0.18,
  dashCooldown: 1.1,
  lives: 3,
  invulnerableTime: 1.2,
};

export const FARMER = {
  radius: 42,
  patrolSpeed: 185,
  chaseSpeed: 295,
  searchSpeed: 220,
  sightRange: 330,
  sightHalfAngle: 0.62, // radians either side of facing
  catchRadius: 56,
  cornerBoost: 1.18, // faster when the turkey is backed against a wall
  loseSightTime: 2.2, // seconds of no sight before giving up the chase
};

export const HAZARDS = {
  knifeFallInterval: 1.15, // seconds between falling knives, stage 1
  knifeFallSpeed: 430,
  knifeSlideSpeed: 300,
  ovenDamageDelay: 0.7, // standing on an oven hurts after this long
  cornScore: 100,
  goldenCornScore: 250, // one rare golden cob per stage, worth 2.5× a normal cob
  escapeScore: 500,
};

export const STAGES = [
  {
    name: 'The Farmyard',
    subtitle: 'Dawn — the farmer is up, and so is your appetite for freedom',
    farmerCount: 1,
    knifeInterval: 1.15,
    knifeSpeed: 430,
    slidingKnives: 0,
    corn: 8,
    hayBales: 6,
    ovens: 0,
    fences: true,
    palette: { sky: '#f7c873', ground: '#c98f4e', grass: '#7fae4c' },
  },
  {
    name: 'The Kitchen',
    subtitle: 'Inside — ovens roar, knives fly, the carving board waits',
    farmerCount: 2,
    knifeInterval: 0.85,
    knifeSpeed: 540,
    slidingKnives: 2,
    corn: 8,
    hayBales: 2,
    ovens: 3,
    fences: false,
    palette: { sky: '#e8a35c', ground: '#b0703a', grass: '#8a6b4f' },
  },
];

// Autumn palette shared by every draw call.
export const COLORS = {
  cream: '#fff3d6',
  paper: '#fdf6e3',
  ink: '#3a2415',
  orange: '#e8641c',
  gold: '#f2a71b',
  red: '#c22e1f',
  green: '#4d7c3a',
  brown: '#6b4423',
  darkBrown: '#4a2c14',
  hay: '#e3b93c',
  steel: '#c9ced6',
  steelDark: '#8b939e',
};

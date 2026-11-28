// Stages: where everything spawns in the farmyard and in the kitchen.
// One job: turn a stage definition + a seeded RNG into a concrete layout.

import { STAGES, VIEW } from './config.js';
import { createCorn, createGate, createHay, createOven } from './obstacles.js';
import { createFarmer } from './farmer.js';
import { clamp, range } from './random.js';

function scatter(rng, count, minX, maxX, minY, maxY, keepAway, placed) {
  const spots = [];
  let guard = 0;
  while (spots.length < count && guard++ < 400) {
    const x = range(rng, minX, maxX);
    const y = range(rng, minY, maxY);
    const ok = [...placed, ...spots].every(
      (p) => Math.hypot(p.x - x, p.y - y) > keepAway,
    );
    if (ok) spots.push({ x, y });
  }
  return spots;
}

export function buildStage(index, rng) {
  const def = STAGES[index];
  const placed = [{ x: 120, y: VIEW.height - 120 }]; // turkey spawn, keep clear

  // The escape gate sits at the far side of the arena.
  const gate = createGate(VIEW.width - 90, 180 + index * 240);

  const haySpots = scatter(rng, def.hayBales, 140, VIEW.width - 200, 160, VIEW.height - 120, 130, placed);
  // Farmyard cover is hay bales; the kitchen's cover is flour sacks.
  const hay = haySpots.map((s) => createHay(s.x, s.y, index === 1 ? 'flour' : 'hay'));
  placed.push(...haySpots);

  const ovenSpots = scatter(rng, def.ovens, 300, VIEW.width - 300, 180, VIEW.height - 160, 220, placed);
  const ovens = ovenSpots.map((s) => createOven(s.x, s.y));
  placed.push(...ovenSpots);

  const cornSpots = scatter(rng, def.corn, 120, VIEW.width - 140, 130, VIEW.height - 90, 90, placed);
  const corn = cornSpots.map((s) => createCorn(s.x, s.y));
  // One rare golden cob per stage (worth 2.5×): the last cob in the list,
  // so the playtest's "first cob is +100" check is untouched.
  if (corn.length > 0) corn[corn.length - 1].kind = 'golden';

  // Farmers patrol between waypoints far from the turkey's spawn.
  const farmers = [];
  for (let i = 0; i < def.farmerCount; i++) {
    const fx = VIEW.width * (0.55 + i * 0.2);
    const fy = 200 + i * 180;
    const waypoints = [
      { x: clamp(fx - 220, 100, VIEW.width - 100), y: clamp(fy - 90, 120, VIEW.height - 100) },
      { x: clamp(fx + 180, 100, VIEW.width - 100), y: clamp(fy + 60, 120, VIEW.height - 100) },
      { x: clamp(fx + 60, 100, VIEW.width - 100), y: clamp(fy + 150, 120, VIEW.height - 100) },
      { x: clamp(fx - 140, 100, VIEW.width - 100), y: clamp(fy + 40, 120, VIEW.height - 100) },
    ];
    farmers.push(createFarmer(fx, fy, waypoints, rng));
  }

  return { def, gate, hay, ovens, corn, farmers };
}

export function stageName(index) {
  return STAGES[index].name;
}

export function stageSubtitle(index) {
  return STAGES[index].subtitle;
}

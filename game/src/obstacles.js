// Hazards and pickups: ovens, carving knives, hay bales, corn and the
// escape gate. Each one knows how to update itself and how to draw itself.

import { HAZARDS, VIEW } from './config.js';
import { clamp, distance, range } from './random.js';

export function createOven(x, y) {
  return { x, y, w: 110, h: 76, heat: 0, onTurkeyTime: 0 };
}

export function createHay(x, y, kind = 'hay') {
  return { x, y, r: 32, kind }; // kind: 'hay' in the farmyard, 'flour' in the kitchen
}

export function createCorn(x, y, kind = 'corn') {
  // Deterministic bob phase from position, so screenshot mode is exact.
  // kind: 'corn' (+100) or 'golden' (+250) — one rare golden cob per stage.
  return { x, y, taken: false, kind, bob: (x * 0.37 + y * 0.11) % 6 };
}

export function createGate(x, y) {
  return { x, y, w: 90, h: 120, open: false };
}

export function createKnife(x, y, vx, vy, kind) {
  // kind: 'fall' drops from the sky with a warning shadow, 'slide' runs
  // across the floor. Both are telegraphed before they can hurt.
  return { x, y, vx, vy, kind, warn: kind === 'fall' ? 0.55 : 0.6, rot: 0, dead: false };
}

export function spawnFallingKnife(rng, stage) {
  const x = range(rng, 80, VIEW.width - 80);
  return createKnife(x, -40, 0, stage.knifeSpeed * range(rng, 0.9, 1.2), 'fall');
}

export function spawnSlidingKnife(rng, stage) {
  const fromLeft = rng() < 0.5;
  const y = range(rng, 140, VIEW.height - 60);
  // Starts at the arena edge, telegraphing for 0.6 s before it moves.
  return createKnife(
    fromLeft ? 10 : VIEW.width - 10,
    y,
    (fromLeft ? 1 : -1) * stage.knifeSpeed * 0.55,
    0,
    'slide',
  );
}

export function updateKnives(knives, turkey, dt, world) {
  for (const k of knives) {
    if (k.warn > 0) {
      k.warn -= dt;
      continue; // telegraphing: shadow only, no danger yet
    }
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.rot += dt * (k.kind === 'fall' ? 6 : 2);
    if (k.y > VIEW.height + 60 || k.x < -80 || k.x > VIEW.width + 80) {
      k.dead = true;
      continue;
    }
    if (turkey.invulnerable <= 0 && distance(k.x, k.y, turkey.x, turkey.y) < 44) {
      k.dead = true;
      world.onKnifeHit();
    }
  }
  return knives.filter((k) => !k.dead);
}

export function updateOvens(ovens, turkey, dt, world) {
  for (const o of ovens) {
    o.heat = 0.5 + Math.sin(Date.now() / 300 + o.x) * 0.5;
    const inside =
      turkey.x > o.x - o.w / 2 && turkey.x < o.x + o.w / 2 &&
      turkey.y > o.y - o.h / 2 && turkey.y < o.y + o.h / 2;
    if (inside && turkey.invulnerable <= 0) {
      o.onTurkeyTime += dt;
      if (o.onTurkeyTime > HAZARDS.ovenDamageDelay) {
        o.onTurkeyTime = 0;
        world.onOvenHit();
      }
    } else {
      o.onTurkeyTime = 0;
    }
  }
}

export function drawOven(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x, o.y);
  // Red heat-ring danger zone on the floor: do not stand here.
  ctx.strokeStyle = `rgba(194, 46, 31, ${0.35 + o.heat * 0.25})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, o.h / 2 + 6, o.w / 2 + 18, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Heat shimmer glow.
  ctx.fillStyle = `rgba(232, 100, 28, ${0.08 + o.heat * 0.1})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, o.w / 2 + 14, o.h / 2 + 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: a white range with a black top panel, so it reads as an oven.
  ctx.fillStyle = '#f5f0e6';
  ctx.beginPath();
  ctx.roundRect(-o.w / 2, -o.h / 2, o.w, o.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Black control strip with knobs and the label.
  ctx.fillStyle = '#2f333a';
  ctx.beginPath();
  ctx.roundRect(-o.w / 2 + 6, -o.h / 2 + 6, o.w - 12, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#c9ced6';
  for (const kx of [-o.w / 2 + 18, o.w / 2 - 18]) {
    ctx.beginPath();
    ctx.arc(kx, -o.h / 2 + 14, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', 0, -o.h / 2 + 18);
  // Open door: a black frame with orange flames inside.
  ctx.fillStyle = '#2f333a';
  ctx.beginPath();
  ctx.roundRect(-o.w / 2 + 10, -o.h / 2 + 28, o.w - 20, o.h - 38, 5);
  ctx.fill();
  ctx.fillStyle = `rgba(255, ${140 + Math.floor(o.heat * 80)}, 40, 0.95)`;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2 + 16, -o.h / 2 + 34, o.w - 32, o.h - 50, 4);
  ctx.fill();
  // Flames licking out of the open door.
  ctx.fillStyle = '#f2a71b';
  for (let i = 0; i < 3; i++) {
    const fx = -o.w / 2 + 26 + i * 26;
    const fh = 12 + Math.sin(time * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(fx - 8, o.h / 2 - 12);
    ctx.quadraticCurveTo(fx, o.h / 2 - 12 - fh - 8, fx + 8, o.h / 2 - 12);
    ctx.closePath();
    ctx.fill();
  }
  // Steam puffs rising off the hot top, so the oven reads as lit even
  // when the flames are small. Positions ride on time, so a frozen
  // screenshot is still exact.
  for (let i = 0; i < 3; i++) {
    const rise = ((time * 14 + i * 22) % 36);
    const sx = -o.w / 4 + i * (o.w / 4) + Math.sin(time * 2 + i * 2) * 4;
    const sy = -o.h / 2 - 8 - rise;
    ctx.fillStyle = `rgba(253, 246, 227, ${0.55 - (rise / 36) * 0.45})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 5 + rise * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHay(ctx, h) {
  ctx.save();
  ctx.translate(h.x, h.y);
  if (h.kind === 'flour') {
    drawFlourSack(ctx, h);
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(58, 36, 21, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, h.r * 0.7, h.r, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Muted tan, not saturated gold, so the turkey and the corn stand out.
  ctx.fillStyle = '#cbb06a';
  ctx.beginPath();
  ctx.arc(0, 0, h.r, 0, Math.PI * 2);
  ctx.fill();
  // Darker band around the middle.
  ctx.strokeStyle = '#a8894f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, h.r - 3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = '#a8894f';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, h.r - 8 - Math.abs(i) * 7, 0.4 + i * 0.35, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // A few straws sticking out.
  ctx.strokeStyle = '#e8d27a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-h.r + 6, -10);
  ctx.lineTo(-h.r - 8, -22);
  ctx.moveTo(h.r - 8, -14);
  ctx.lineTo(h.r + 6, -26);
  ctx.stroke();
  ctx.restore();
}

// A flour sack: the kitchen's cover, same job as a hay bale, no hay on
// the kitchen floor.
function drawFlourSack(ctx, h) {
  const r = h.r;
  ctx.fillStyle = 'rgba(58, 36, 21, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.7, r, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sack body: cream canvas, tied at the top.
  ctx.fillStyle = '#f3ead3';
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, r * 0.6);
  ctx.quadraticCurveTo(-r * 0.9, -r * 0.2, -r * 0.45, -r * 0.55);
  ctx.lineTo(r * 0.45, -r * 0.55);
  ctx.quadraticCurveTo(r * 0.9, -r * 0.2, r * 0.75, r * 0.6);
  ctx.quadraticCurveTo(0, r * 0.85, -r * 0.75, r * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Tied neck + bow.
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.roundRect(-r * 0.4, -r * 0.85, r * 0.8, r * 0.35, 4);
  ctx.fill();
  ctx.strokeStyle = '#a8894f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, -r * 0.5);
  ctx.lineTo(r * 0.4, -r * 0.5);
  ctx.stroke();
  // Label.
  ctx.fillStyle = '#6b4423';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FLOUR', 0, r * 0.2);
}

export function drawCorn(ctx, c, time) {
  if (c.taken) return;
  const bob = Math.sin(time * 3 + c.bob) * 3;
  const golden = c.kind === 'golden';
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  if (golden) {
    // Golden cob: bigger, brighter, with a glinting star — worth 2.5×.
    ctx.fillStyle = 'rgba(242, 167, 27, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(58, 36, 21, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cob.
  ctx.fillStyle = golden ? '#ffd700' : '#f2c531';
  ctx.beginPath();
  ctx.ellipse(0, 0, golden ? 12 : 9, golden ? 17 : 13, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = golden ? '#e8a91c' : '#d9a92e';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 5, 0, 1.6, golden ? 15 : 11, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Green husk.
  ctx.fillStyle = '#4d7c3a';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(0, 16);
  ctx.lineTo(8, 8);
  ctx.closePath();
  ctx.fill();
  if (golden) {
    // A four-point sparkle that turns with time, so the golden cob glints.
    ctx.save();
    ctx.translate(10, -14);
    ctx.rotate(time * 2);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(2, -2);
    ctx.lineTo(7, 0);
    ctx.lineTo(2, 2);
    ctx.lineTo(0, 7);
    ctx.lineTo(-2, 2);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  // Landing shadow: a dark ellipse on the floor under a falling knife, so
  // the player can see where it will land. It grows darker and wider as
  // the knife drops. A sliding knife gets a small shadow under its body.
  if (k.kind === 'fall') {
    const fall = Math.min(1, Math.max(0, (k.y + 40) / 760));
    ctx.fillStyle = `rgba(58, 36, 21, ${0.08 + fall * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(0, VIEW.height - k.y - 40, 10 + fall * 16, 5 + fall * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(58, 36, 21, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 34, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (k.warn > 0) {
    // Telegraph: a growing shadow + glint where it will land. A sliding
    // knife also draws a red warning line along the floor it is about to
    // cross, so the player can step out of the way.
    const a = 0.25 + (0.6 - k.warn) * 0.6;
    if (k.kind === 'slide') {
      ctx.strokeStyle = `rgba(194, 46, 31, ${a})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(k.vx > 0 ? 620 : -620, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = `rgba(194, 46, 31, ${a})`;
    ctx.beginPath();
    ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, 10);
    ctx.restore();
    return;
  }
  ctx.rotate(k.rot);
  // Blade: big and bright, so it reads at a glance.
  ctx.fillStyle = '#dfe3e8';
  ctx.beginPath();
  ctx.moveTo(-52, -9);
  ctx.lineTo(26, -14);
  ctx.lineTo(44, 0);
  ctx.lineTo(26, 14);
  ctx.lineTo(-52, 9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b939e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(36, 0);
  ctx.stroke();
  // Wooden handle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.roundRect(-72, -10, 22, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(-66, 0, 3, 0, Math.PI * 2);
  ctx.arc(-58, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGate(ctx, g, time) {
  ctx.save();
  ctx.translate(g.x, g.y);
  // Golden glow: freedom is that way.
  const pulse = 0.25 + Math.sin(time * 2.5) * 0.08;
  ctx.fillStyle = `rgba(242, 167, 27, ${pulse})`;
  ctx.beginPath();
  ctx.roundRect(-g.w / 2 - 10, -g.h / 2 - 10, g.w + 20, g.h + 20, 12);
  ctx.fill();
  // Fence posts + open gate.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-g.w / 2 - 6, -g.h / 2, 10, g.h);
  ctx.fillRect(g.w / 2 - 4, -g.h / 2, 10, g.h);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.roundRect(-g.w / 2, -g.h / 2, g.w, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 0, -g.h / 2 - 14);
  // Green woods beyond.
  ctx.fillStyle = '#4d7c3a';
  ctx.beginPath();
  ctx.moveTo(-g.w / 2 + 8, g.h / 2);
  ctx.lineTo(-g.w / 2 + 22, -g.h / 2 + 26);
  ctx.lineTo(-g.w / 2 + 36, g.h / 2);
  ctx.closePath();
  ctx.moveTo(g.w / 2 - 36, g.h / 2);
  ctx.lineTo(g.w / 2 - 22, -g.h / 2 + 26);
  ctx.lineTo(g.w / 2 - 8, g.h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The farmer: patrol, chase, search and corner. He is the game's brain —
// he walks his rounds, spots the turkey in his vision cone, gives chase,
// loses it behind hay, searches the last place he saw it, and speeds up
// when the bird is backed into a corner.

import { FARMER, VIEW } from './config.js';
import { angleDiff, angleTo, clamp, distance, range } from './random.js';

export const FARMER_STATE = {
  PATROL: 'patrol',
  CHASE: 'chase',
  SEARCH: 'search',
};

export function createFarmer(x, y, waypoints, rng) {
  return {
    x,
    y,
    facing: rng() * Math.PI * 2,
    state: FARMER_STATE.PATROL,
    waypointIndex: 0,
    waypoints,
    lastSeen: null, // {x, y} where the turkey was last spotted
    loseSight: 0,
    searchTime: 0,
    speed: FARMER.patrolSpeed,
    spottedFlash: 0, // "!" above his head when he spots the turkey
    walkPhase: rng() * 6,
  };
}

function canSee(f, turkey, world) {
  if (turkey.hidden) return false;
  const d = distance(f.x, f.y, turkey.x, turkey.y);
  if (d > FARMER.sightRange) return false;
  const toTurkey = angleTo(f.x, f.y, turkey.x, turkey.y);
  if (Math.abs(angleDiff(f.facing, toTurkey)) > FARMER.sightHalfAngle && d > 70) {
    return false; // outside the vision cone (unless right on top of him)
  }
  return !world.blocksSight(f.x, f.y, turkey.x, turkey.y);
}

function moveToward(f, tx, ty, speed, dt) {
  const d = distance(f.x, f.y, tx, ty);
  if (d < 4) return;
  const a = angleTo(f.x, f.y, tx, ty);
  f.facing += angleDiff(f.facing, a) * Math.min(1, dt * 6);
  f.x = clamp(f.x + Math.cos(a) * speed * dt, FARMER.radius, VIEW.width - FARMER.radius);
  f.y = clamp(f.y + Math.sin(a) * speed * dt, FARMER.radius + 46, VIEW.height - FARMER.radius);
  f.walkPhase += dt * 9;
}

export function updateFarmer(f, turkey, world, dt) {
  if (f.spottedFlash > 0) f.spottedFlash -= dt;
  const sees = canSee(f, turkey, world);

  if (sees) {
    if (f.state !== FARMER_STATE.CHASE) {
      f.spottedFlash = 0.9;
      world.onSpotted();
    }
    f.state = FARMER_STATE.CHASE;
    f.lastSeen = { x: turkey.x, y: turkey.y };
    f.loseSight = 0;
  } else if (f.state === FARMER_STATE.CHASE) {
    f.loseSight += dt;
    if (f.loseSight > FARMER.loseSightTime) {
      f.state = FARMER_STATE.SEARCH;
      f.searchTime = 3.5;
    }
  }

  if (f.state === FARMER_STATE.PATROL) {
    const wp = f.waypoints[f.waypointIndex];
    moveToward(f, wp.x, wp.y, FARMER.patrolSpeed, dt);
    if (distance(f.x, f.y, wp.x, wp.y) < 14) {
      f.waypointIndex = (f.waypointIndex + 1) % f.waypoints.length;
    }
  } else if (f.state === FARMER_STATE.CHASE) {
    // Cornering: the turkey backed against a wall or an oven gets no mercy.
    const cornered =
      turkey.x < 90 || turkey.x > VIEW.width - 90 ||
      turkey.y < 130 || turkey.y > VIEW.height - 90 ||
      world.nearOven(turkey.x, turkey.y);
    const speed = FARMER.chaseSpeed * (cornered ? FARMER.cornerBoost : 1);
    moveToward(f, turkey.x, turkey.y, speed, dt);
  } else if (f.state === FARMER_STATE.SEARCH) {
    f.searchTime -= dt;
    if (f.lastSeen) {
      moveToward(f, f.lastSeen.x, f.lastSeen.y, FARMER.searchSpeed, dt);
      if (distance(f.x, f.y, f.lastSeen.x, f.lastSeen.y) < 20) {
        // Sniff around the spot, then give up and go back to patrol.
        f.facing += dt * 2.4;
      }
    }
    if (f.searchTime <= 0) {
      f.state = FARMER_STATE.PATROL;
      f.lastSeen = null;
    }
  }

  // Caught?
  if (distance(f.x, f.y, turkey.x, turkey.y) < FARMER.catchRadius && turkey.invulnerable <= 0) {
    world.onCaught(f);
  }
}

export function drawFarmer(ctx, f, time) {
  const swing = Math.sin(f.walkPhase) * 4;

  ctx.save();
  ctx.translate(f.x, f.y);

  // Vision cone, faint, only while patrolling or searching.
  if (f.state !== FARMER_STATE.CHASE) {
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = '#f2a71b';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, FARMER.sightRange, f.facing - FARMER.sightHalfAngle, f.facing + FARMER.sightHalfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Big farmer: scaled up so he reads at a glance on a shrunk contact
  // sheet. The vision cone above stays unscaled (it marks his real range).
  // The draw scale matches the collision radius (42), so what the player
  // sees is what catches the bird.
  ctx.scale(1.8, 1.8);

  // Shadow.
  ctx.fillStyle = 'rgba(58, 36, 21, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs.
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-7, 8);
  ctx.lineTo(-7 + swing, 22);
  ctx.moveTo(7, 8);
  ctx.lineTo(7 - swing, 22);
  ctx.stroke();

  // Overalls, with a cream outline so he lifts off the ground.
  ctx.fillStyle = '#3f6fb5';
  ctx.beginPath();
  ctx.roundRect(-15, -12, 30, 26, 8);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Shirt.
  ctx.fillStyle = '#c22e1f';
  ctx.beginPath();
  ctx.roundRect(-15, -12, 30, 12, 6);
  ctx.fill();
  // Overall straps.
  ctx.strokeStyle = '#2c4f86';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -12);
  ctx.lineTo(-9, 2);
  ctx.moveTo(9, -12);
  ctx.lineTo(9, 2);
  ctx.stroke();

  // Head + straw hat.
  const hx = Math.cos(f.facing) * 4;
  const hy = Math.sin(f.facing) * 3;
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(hx, hy - 20, 11, 0, Math.PI * 2);
  ctx.fill();
  // Angry brows while chasing.
  if (f.state === FARMER_STATE.CHASE) {
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx - 7, hy - 26);
    ctx.lineTo(hx - 1, hy - 23);
    ctx.moveTo(hx + 7, hy - 26);
    ctx.lineTo(hx + 1, hy - 23);
    ctx.stroke();
  }
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(hx - 4, hy - 21, 1.6, 0, Math.PI * 2);
  ctx.arc(hx + 4, hy - 21, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e3b93c';
  ctx.beginPath();
  ctx.ellipse(hx, hy - 28, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(hx, hy - 30, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a06a33';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(hx, hy - 28, 16, 5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Pitchfork, held at the ready.
  ctx.save();
  ctx.rotate(f.facing);
  ctx.strokeStyle = '#8b939e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(14, -8);
  ctx.lineTo(34, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(34, -13);
  ctx.lineTo(40, -8);
  ctx.lineTo(34, -3);
  ctx.stroke();
  ctx.restore();

  // "!" when he spots the turkey.
  if (f.spottedFlash > 0) {
    const bounce = Math.abs(Math.sin(time * 10)) * 4;
    ctx.fillStyle = '#c22e1f';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -48 - bounce);
  }

  ctx.restore();
}

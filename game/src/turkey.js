// The turkey: movement, dash, hiding, and how it looks on the canvas.
// The player is a plump brown bird with a red wattle and a fanned tail —
// drawn entirely in code, no image files.

import { TURKEY, VIEW } from './config.js';
import { clamp } from './random.js';

export function createTurkey(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 0, // radians, where the beak points
    moving: false,
    lives: TURKEY.lives,
    invulnerable: 0,
    dashTime: 0,
    dashCooldown: 0,
    hiding: false,
    hidden: false, // true while tucked behind a hay bale
    distance: 0, // metres run, for the HUD and the score
    bobPhase: 0, // waddle animation
  };
}

export function updateTurkey(t, input, dt, world) {
  const speed = t.dashTime > 0 ? TURKEY.dashSpeed : TURKEY.walkSpeed;
  let mx = 0;
  let my = 0;

  if (input.up) my -= 1;
  if (input.down) my += 1;
  if (input.left) mx -= 1;
  if (input.right) mx += 1;

  // Mouse: click-to-move steers toward the target until reached.
  if (!mx && !my && input.target && input.targetActive) {
    const dx = input.target.x - t.x;
    const dy = input.target.y - t.y;
    if (Math.hypot(dx, dy) > 12) {
      mx = dx / Math.hypot(dx, dy);
      my = dy / Math.hypot(dx, dy);
    }
  }

  const len = Math.hypot(mx, my);
  t.moving = len > 0;
  if (t.moving) {
    mx /= len;
    my /= len;
    t.facing = Math.atan2(my, mx);
    t.bobPhase += dt * 14;
  }

  // Dash: a short burst on Shift / Space, then a cooldown.
  if (input.dash && t.dashCooldown <= 0 && t.dashTime <= 0 && t.moving) {
    t.dashTime = TURKEY.dashTime;
    t.dashCooldown = TURKEY.dashCooldown;
    world.onDash();
  }
  if (t.dashTime > 0) t.dashTime -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;

  const nx = t.x + mx * speed * dt;
  const ny = t.y + my * speed * dt;
  const moved = Math.hypot(nx - t.x, ny - t.y);
  t.distance += moved / 50; // 50 px ≈ 1 metre of frantic running
  t.x = clamp(nx, TURKEY.radius, VIEW.width - TURKEY.radius);
  t.y = clamp(ny, TURKEY.radius + 46, VIEW.height - TURKEY.radius);

  // Hiding: hold H (or stand still) tucked behind a hay bale.
  t.hiding = input.hide;
  t.hidden = t.hiding && world.nearHay(t.x, t.y);

  if (t.invulnerable > 0) t.invulnerable -= dt;
}

export function hurtTurkey(t, world) {
  if (t.invulnerable > 0) return false;
  t.lives -= 1;
  t.invulnerable = TURKEY.invulnerableTime;
  world.onHurt();
  return true;
}

export function drawTurkey(ctx, t, time) {
  const bob = t.moving ? Math.sin(t.bobPhase) * 2 : Math.sin(time * 2) * 0.8;
  const blink = t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;

  ctx.save();
  ctx.translate(t.x, t.y + bob * 0.4);
  if (blink) ctx.globalAlpha = 0.35;

  // Big bird: scaled up so it reads at a glance when the screenshot is
  // shrunk to a contact sheet. All of the drawing below is in bird units.
  // The draw scale matches the collision radius (40), so what the player
  // sees is what the farmer catches.
  ctx.scale(1.9, 1.9);

  // Shadow.
  ctx.fillStyle = 'rgba(58, 36, 21, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dash puffs: three dust clouds trailing behind the bird while it dashes,
  // so a dash reads as a burst even in a frozen screenshot.
  if (t.dashTime > 0) {
    const puffA = Math.max(0.15, t.dashTime / TURKEY.dashTime);
    ctx.fillStyle = `rgba(253, 246, 227, ${0.7 * puffA})`;
    const bx = Math.cos(t.facing + Math.PI);
    const by = Math.sin(t.facing + Math.PI);
    for (let i = 0; i < 3; i++) {
      const px = bx * (26 + i * 12) + (i - 1) * 6;
      const py = by * (26 + i * 12) + (i % 2 === 0 ? 6 : -6);
      ctx.beginPath();
      ctx.arc(px, py, 9 - i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fanned tail behind the body: four feathers in autumn colours.
  const tailColors = ['#c22e1f', '#e8641c', '#f2a71b', '#e8b93c'];
  ctx.save();
  ctx.rotate(t.facing + Math.PI);
  tailColors.forEach((color, i) => {
    const off = i - 1.5;
    ctx.save();
    ctx.rotate((off * Math.PI) / 9);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-20, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(-32, 0, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Body: a plump brown oval with a cream outline so it lifts off the soil.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(-3, -3, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#5d3717';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 12, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Head, turned toward facing.
  const hx = Math.cos(t.facing) * 20;
  const hy = Math.sin(t.facing) * 14;
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.arc(hx, hy - 6, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Red wattle.
  ctx.fillStyle = '#c22e1f';
  ctx.beginPath();
  ctx.ellipse(hx + Math.cos(t.facing) * 6, hy + 2, 4, 6, t.facing, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a71b';
  ctx.beginPath();
  ctx.moveTo(hx + Math.cos(t.facing) * 8, hy - 8);
  ctx.lineTo(hx + Math.cos(t.facing) * 17, hy - 5);
  ctx.lineTo(hx + Math.cos(t.facing) * 8, hy - 2);
  ctx.closePath();
  ctx.fill();
  // Panicked eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(hx + Math.cos(t.facing - 0.5) * 4, hy - 9, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(hx + Math.cos(t.facing - 0.5) * 5, hy - 9, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Legs, mid-waddle.
  ctx.strokeStyle = '#f2a71b';
  ctx.lineWidth = 3;
  const legSwing = t.moving ? Math.sin(t.bobPhase) * 5 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-6 + legSwing, 24);
  ctx.moveTo(6, 16);
  ctx.lineTo(6 - legSwing, 24);
  ctx.stroke();

  ctx.restore();
}

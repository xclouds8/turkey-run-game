// Scene painting: the farmyard, the kitchen, the title screen and the end
// screens. All art is drawn in code — autumn colours, chunky shapes, comic
// timing — so the screenshots show the game, not a photograph of it.

import { COLORS, VIEW } from './config.js';
import { drawGate } from './obstacles.js';
import { drawTurkey } from './turkey.js';

export function drawBackground(ctx, stageIndex, time) {
  if (stageIndex === 0) drawFarmyard(ctx, time);
  else drawKitchen(ctx, time);
}

function drawFarmyard(ctx, time) {
  // Autumn sky gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#f7c873');
  sky.addColorStop(1, '#f2a35c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 220);

  // Low sun, kept clear of the FREEDOM gate label at the far right.
  ctx.fillStyle = 'rgba(255, 240, 190, 0.9)';
  ctx.beginPath();
  ctx.arc(1000, 78, 46, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(253, 246, 227, 0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 12 + i * 480) % (VIEW.width + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, 60 + i * 34, 70, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, 66 + i * 34, 50, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant barn + silo, kept clear of the 46 px HUD bar at the top: the
  // roof peak sits at y=110 and the silo dome tops out at y=53.
  ctx.fillStyle = '#a03d2a';
  ctx.beginPath();
  ctx.moveTo(60, 220);
  ctx.lineTo(60, 150);
  ctx.lineTo(150, 110);
  ctx.lineTo(240, 150);
  ctx.lineTo(240, 220);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7c2d1e';
  ctx.beginPath();
  ctx.moveTo(150, 110);
  ctx.lineTo(240, 150);
  ctx.lineTo(240, 170);
  ctx.lineTo(150, 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(88, 70, 34, 90);
  ctx.beginPath();
  ctx.arc(105, 70, 17, Math.PI, 0);
  ctx.fill();

  // Ground.
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(0, 220, VIEW.width, VIEW.height - 220);
  ctx.fillStyle = '#b57e3f';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(0, 250 + i * 52, VIEW.width, 6);
  }

  // Grass tufts + fallen leaves.
  ctx.strokeStyle = '#7fae4c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 137) % VIEW.width;
    const gy = 250 + ((i * 89) % 430);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 9);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 8, gy - 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8641c';
  for (let i = 0; i < 14; i++) {
    const lx = (i * 211 + 40) % VIEW.width;
    const ly = 260 + ((i * 67) % 420);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fence along the top of the yard.
  ctx.fillStyle = '#8a5a2b';
  for (let x = 20; x < VIEW.width; x += 90) {
    ctx.fillRect(x, 226, 8, 34);
  }
  ctx.fillRect(0, 232, VIEW.width, 6);
  ctx.fillRect(0, 250, VIEW.width, 6);

  // A parked tractor, bottom-left, and a pumpkin patch, bottom-right, so
  // the mid-field is not one wide empty tan expanse. Both sit at the
  // edges, clear of the title panel and the chase line.
  ctx.save();
  // Tractor body.
  ctx.fillStyle = '#c22e1f';
  ctx.beginPath();
  ctx.roundRect(46, 580, 110, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#a03d2a';
  ctx.beginPath();
  ctx.roundRect(120, 592, 44, 22, 6);
  ctx.fill();
  // Cab + window.
  ctx.fillStyle = '#c22e1f';
  ctx.beginPath();
  ctx.roundRect(56, 544, 52, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.roundRect(64, 550, 36, 26, 4);
  ctx.fill();
  // Exhaust pipe.
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(150, 592);
  ctx.lineTo(150, 566);
  ctx.stroke();
  // Wheels.
  ctx.fillStyle = '#2f333a';
  ctx.beginPath();
  ctx.arc(82, 620, 26, 0, Math.PI * 2);
  ctx.arc(152, 628, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b939e';
  ctx.beginPath();
  ctx.arc(82, 620, 10, 0, Math.PI * 2);
  ctx.arc(152, 628, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pumpkin patch: four pumpkins with ribs, stems and leaves.
  for (const [px, py, pr] of [[1100, 548, 20], [1150, 566, 24], [1204, 546, 18], [1124, 584, 16]]) {
    ctx.fillStyle = '#e8641c';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c24a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 0.55, pr, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#4d7c3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, py - pr + 2);
    ctx.lineTo(px + 3, py - pr - 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#4d7c3a';
  ctx.beginPath();
  ctx.ellipse(1178, 528, 14, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitchen(ctx, time) {
  // Warm wall.
  ctx.fillStyle = '#e8c39a';
  ctx.fillRect(0, 0, VIEW.width, 200);
  // Tile backsplash.
  ctx.fillStyle = '#d9a05f';
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 16; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#c98f4e' : '#d9a05f';
      ctx.fillRect(x * 82 + 4, 120 + y * 20, 74, 16);
    }
  }
  // Hanging copper pots.
  for (let i = 0; i < 4; i++) {
    const px = 180 + i * 300;
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 14, 58);
    ctx.lineTo(px - 14, 66);
    ctx.moveTo(px + 14, 58);
    ctx.lineTo(px + 14, 66);
    ctx.stroke();
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.arc(px, 90, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.arc(px, 90, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a05f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, 90, 26, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // Wooden floor.
  ctx.fillStyle = '#a9713d';
  ctx.fillRect(0, 200, VIEW.width, VIEW.height - 200);
  ctx.fillStyle = '#96622f';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(0, 230 + i * 62, VIEW.width, 4);
  }
  // Big kitchen table (counter) across the middle-left.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.roundRect(60, 300, 300, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(76, 340, 12, 60);
  ctx.fillRect(332, 340, 12, 60);
  // A pumpkin and a pie on the table.
  ctx.fillStyle = '#e8641c';
  ctx.beginPath();
  ctx.arc(150, 292, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d7c3a';
  ctx.fillRect(147, 268, 6, 8);
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.ellipse(290, 294, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Window with evening light.
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.roundRect(980, 30, 220, 130, 8);
  ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.arc(1120, 110, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1090, 30);
  ctx.lineTo(1090, 160);
  ctx.moveTo(980, 95);
  ctx.lineTo(1200, 95);
  ctx.stroke();
}

export function drawTitle(ctx, game, time) {
  // Title block.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(58, 36, 21, 0.72)';
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 430, 130, 860, 290, 18);
  ctx.fill();

  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 230);

  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Escape the Farm', VIEW.width / 2, 280);

  ctx.fillStyle = '#ffd9a0';
  ctx.font = '24px sans-serif';
  ctx.fillText('Dodge the oven · Outrun the farmer · Don’t become dinner', VIEW.width / 2, 322);

  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 26px sans-serif';
  const blink = Math.floor(time * 1.6) % 2 === 0;
  if (blink) ctx.fillText('▶  PRESS ENTER OR CLICK TO RUN  ◀', VIEW.width / 2, 360);

  // Best escape so far, when one exists: proof the bird can get away.
  if (game.bestEscape) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(
      `BEST ESCAPE · ${game.bestEscape.distance} m · Rank: ${game.bestEscape.rank}`,
      VIEW.width / 2,
      398,
    );
  }

  // Controls on a dark pill so they stay readable at a glance. One line,
  // 24 px, so it still reads when the title is shrunk to a thumbnail.
  ctx.fillStyle = 'rgba(58, 36, 21, 0.72)';
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 430, 440, 860, 64, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(253, 246, 227, 0.95)';
  ctx.font = '24px sans-serif';
  ctx.fillText('WASD move · SHIFT dash · H hide · Reach the FREEDOM gate', VIEW.width / 2, 480);
  ctx.restore();
}

export function drawEndScreen(ctx, game, time) {
  const escaped = game.state === 'escaped';
  ctx.save();
  ctx.fillStyle = 'rgba(58, 36, 21, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 250);

    ctx.fillStyle = COLORS.cream;
    ctx.font = '26px Georgia, serif';
    ctx.fillText(
      'You made it past the farm, past the kitchen — Thanksgiving is cancelled (for you).',
      VIEW.width / 2,
      310,
    );

    // Final stats.
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(
      `SCORE ${game.score}   ·   ${Math.floor(game.turkey.distance)} m run   ·   ${game.cornEaten} corn`,
      VIEW.width / 2,
      380,
    );
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('Rank: Free Bird. Now gobble victoriously.', VIEW.width / 2, 420);

    // The bird itself, running through the FREEDOM gate — the win state
    // the sheet was missing.
    drawGate(ctx, { x: VIEW.width / 2 + 60, y: 612, w: 90, h: 120 }, time);
    drawTurkey(
      ctx,
      { x: VIEW.width / 2 - 40, y: 612, facing: 0, moving: true, bobPhase: time * 14, invulnerable: 0, dashTime: 0 },
      time,
    );

    const blink = Math.floor(time * 1.6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLORS.cream;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 500);
    }
  } else {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText('DINNER IS SERVED', VIEW.width / 2, 220);

    ctx.fillStyle = COLORS.cream;
    ctx.font = '26px Georgia, serif';
    ctx.fillText(
      'The farmer got you — and the oven was already warm.',
      VIEW.width / 2,
      272,
    );

    // The turkey, on a platter, with garnish. Comic timing, served cold.
    const px = VIEW.width / 2;
    const py = 380;
    ctx.fillStyle = '#c9ced6';
    ctx.beginPath();
    ctx.ellipse(px, py + 26, 150, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b939e';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Garnish leaves + orange slices around the platter.
    ctx.fillStyle = '#4d7c3a';
    for (const gx of [-120, 120]) {
      ctx.beginPath();
      ctx.ellipse(px + gx, py + 12, 22, 9, gx < 0 ? -0.4 : 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8641c';
    for (const ox of [-88, 88]) {
      ctx.beginPath();
      ctx.arc(px + ox, py + 16, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    // The bird itself, lying on the platter.
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.ellipse(px, py, 62, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(px - 8, py - 8, 44, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, beak up, eyes crossed.
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.arc(px + 62, py - 22, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#c22e1f';
    ctx.beginPath();
    ctx.ellipse(px + 70, py - 8, 6, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a71b';
    ctx.beginPath();
    ctx.moveTo(px + 76, py - 26);
    ctx.lineTo(px + 92, py - 20);
    ctx.lineTo(px + 76, py - 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 56, py - 28);
    ctx.lineTo(px + 62, py - 22);
    ctx.moveTo(px + 68, py - 28);
    ctx.lineTo(px + 62, py - 22);
    ctx.stroke();
    // Drumsticks, sticking up.
    ctx.strokeStyle = '#f2a71b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 40, py - 18);
    ctx.lineTo(px - 52, py - 40);
    ctx.moveTo(px - 28, py - 22);
    ctx.lineTo(px - 36, py - 44);
    ctx.stroke();

    // Final stats.
    ctx.fillStyle = COLORS.cream;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(
      `SCORE ${game.score}   ·   ${Math.floor(game.turkey.distance)} m run   ·   ${game.cornEaten} corn`,
      VIEW.width / 2,
      480,
    );
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('Tip: hide in the hay when the farmer looks your way.', VIEW.width / 2, 520);

    const blink = Math.floor(time * 1.6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLORS.cream;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 580);
    }
  }
  ctx.restore();
}

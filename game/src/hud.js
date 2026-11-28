// The HUD: score, distance, lives, stage, dash meter and alerts, drawn on
// the canvas so the screenshots carry exactly what the player sees.

import { COLORS, TURKEY } from './config.js';

export function drawHud(ctx, game, time) {
  const { turkey, score, stageIndex, stageDef, alert } = game;
  const W = ctx.canvas.width;

  // Top bar.
  ctx.save();
  ctx.fillStyle = 'rgba(58, 36, 21, 0.82)';
  ctx.beginPath();
  ctx.roundRect(0, 0, W, 46, 0);
  ctx.fill();

  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${score}`, 18, 24);

  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(turkey.distance)} m`, W / 2, 24);

  // Lives as hearts.
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < TURKEY.lives; i++) {
    hearts += i < turkey.lives ? '♥ ' : '♡ ';
  }
  ctx.fillStyle = turkey.lives <= 1 ? '#ff6b5e' : COLORS.cream;
  ctx.fillText(hearts.trim(), W - 18, 24);

  // Stage ribbon under the bar.
  ctx.fillStyle = 'rgba(242, 167, 27, 0.92)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 130, 46, 260, 24, 0, 0, 12, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${stageIndex + 1} · ${stageDef.name.toUpperCase()}`, W / 2, 58);

  // Dash meter, bottom-left.
  const dashReady = turkey.dashCooldown <= 0;
  const dashFrac = dashReady ? 1 : 1 - turkey.dashCooldown / TURKEY.dashCooldown;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(58, 36, 21, 0.7)';
  ctx.beginPath();
  ctx.roundRect(18, ctx.canvas.height - 34, 150, 18, 9);
  ctx.fill();
  ctx.fillStyle = dashReady ? COLORS.gold : '#c9a35c';
  ctx.beginPath();
  ctx.roundRect(20, ctx.canvas.height - 32, 146 * dashFrac, 14, 7);
  ctx.fill();
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(dashReady ? 'DASH READY  [SHIFT]' : 'DASH…', 24, ctx.canvas.height - 24);

  // Controls hint, bottom-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(253, 246, 227, 0.95)';
  ctx.font = '15px sans-serif';
  ctx.fillText('WASD / Arrows move · Click to move · H hide · M mute', W - 18, ctx.canvas.height - 24);

  // Alert banner: SPOTTED! / HIDDEN / CAUGHT flashes. White outline plus a
  // dark-brown shadow so it reads even on the orange sky.
  if (alert && alert.until > time) {
    const alpha = Math.min(1, (alert.until - time) * 2);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fff3d6';
    ctx.shadowColor = '#3a2415';
    ctx.shadowOffsetY = 3;
    ctx.shadowBlur = 0;
    ctx.strokeText(alert.text, W / 2, 130);
    ctx.fillStyle = alert.color;
    ctx.fillText(alert.text, W / 2, 130);
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

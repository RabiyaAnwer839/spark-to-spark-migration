/** Draws a Wonderloop postcard onto a canvas. The preview and the download use the same drawing. */

export const POSTCARD_W = 1200;
export const POSTCARD_H = 800;
export const POSTCARD_MAX = 140;

export type Backdrop = 'meadow' | 'night' | 'seaside' | 'sunset';
export type Stamp = 'star' | 'wobble' | 'flower' | 'moon';

export const BACKDROPS: { id: Backdrop; label: string; swatch: string }[] = [
  { id: 'meadow', label: 'meadow', swatch: '#AECCA9' },
  { id: 'night', label: 'night sky', swatch: '#2E2A22' },
  { id: 'seaside', label: 'seaside', swatch: '#AACFD4' },
  { id: 'sunset', label: 'sunset hills', swatch: '#E8AE88' },
];

export const STAMPS: { id: Stamp; label: string }[] = [
  { id: 'star', label: 'star' },
  { id: 'wobble', label: 'wobble' },
  { id: 'flower', label: 'flower' },
  { id: 'moon', label: 'moon' },
];

const INK = '#2E2A22';

function hill(ctx: CanvasRenderingContext2D, y: number, amp: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, POSTCARD_H);
  ctx.lineTo(0, y);
  ctx.bezierCurveTo(300, y - amp, 500, y + amp * 0.6, 760, y - amp * 0.4);
  ctx.bezierCurveTo(950, y - amp, 1100, y, POSTCARD_W, y - amp * 0.3);
  ctx.lineTo(POSTCARD_W, POSTCARD_H);
  ctx.closePath();
  ctx.fill();
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.15, y - r * 0.15, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.15, y + r * 0.15, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.15, y + r * 0.15, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.15, y - r * 0.15, x, y - r);
  ctx.fill();
}

function drawBackdrop(ctx: CanvasRenderingContext2D, b: Backdrop) {
  const W = POSTCARD_W;
  if (b === 'meadow') {
    ctx.fillStyle = '#EAF3F4'; ctx.fillRect(0, 0, W, POSTCARD_H);
    ctx.fillStyle = '#F5D06F'; ctx.beginPath(); ctx.arc(980, 150, 70, 0, Math.PI * 2); ctx.fill();
    hill(ctx, 520, 90, '#AECCA9');
    hill(ctx, 640, 60, '#84AC7C');
  } else if (b === 'night') {
    ctx.fillStyle = '#2E2A22'; ctx.fillRect(0, 0, W, POSTCARD_H);
    [[120, 90], [300, 200], [520, 70], [840, 180], [1040, 90], [700, 260], [200, 330]].forEach(([x, y], i) =>
      sparkle(ctx, x ?? 0, y ?? 0, 10 + (i % 3) * 5, '#F5D06F'),
    );
    hill(ctx, 600, 70, '#446D42');
    hill(ctx, 690, 40, '#325233');
  } else if (b === 'seaside') {
    ctx.fillStyle = '#FDF3D7'; ctx.fillRect(0, 0, W, POSTCARD_H);
    ctx.fillStyle = '#AACFD4'; ctx.fillRect(0, 430, W, 400);
    ctx.strokeStyle = '#EAF3F4'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      for (let x = 40; x < W; x += 120) {
        const y = 500 + row * 80;
        ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 16, x + 60, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#F3D0B8'; ctx.beginPath(); ctx.ellipse(220, 800, 420, 130, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#FBEBE0'; ctx.fillRect(0, 0, W, POSTCARD_H);
    ctx.fillStyle = '#EFB63E'; ctx.beginPath(); ctx.arc(600, 470, 120, 0, Math.PI * 2); ctx.fill();
    hill(ctx, 500, 80, '#E8AE88');
    hill(ctx, 620, 70, '#C96F42');
    hill(ctx, 720, 40, '#A85328');
  }
}

function drawStamp(ctx: CanvasRenderingContext2D, s: Stamp, x: number, y: number) {
  // perforated stamp frame
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.06);
  ctx.fillStyle = '#FDFAF4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.fillRect(-80, -95, 160, 190);
  ctx.strokeRect(-80, -95, 160, 190);
  ctx.setLineDash([]);
  ctx.lineWidth = 5;
  if (s === 'star') {
    sparkle(ctx, 0, 0, 55, '#EFB63E');
  } else if (s === 'moon') {
    ctx.fillStyle = '#F5D06F';
    ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FDFAF4';
    ctx.beginPath(); ctx.arc(22, -14, 44, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'flower') {
    ctx.fillStyle = '#D88071';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 28, Math.sin(a) * 28 - 10, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#F5D06F'; ctx.beginPath(); ctx.arc(0, -10, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5E8C58'; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, 75); ctx.stroke();
  } else {
    // wobble: a round clay creature
    ctx.fillStyle = '#DD8C5E';
    ctx.beginPath(); ctx.ellipse(0, 10, 58, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-18, 0, 6, 0, Math.PI * 2); ctx.arc(18, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 18, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

export function drawPostcard(
  canvas: HTMLCanvasElement,
  opts: { backdrop: Backdrop; stamp: Stamp; message: string },
) {
  canvas.width = POSTCARD_W;
  canvas.height = POSTCARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawBackdrop(ctx, opts.backdrop);

  // paper note for the message
  ctx.save();
  ctx.translate(90, 110);
  ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(253, 250, 244, 0.94)';
  ctx.strokeStyle = 'rgba(46, 42, 34, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(0, 0, 760, 470, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#C96F42';
  ctx.font = '700 40px Gaegu, "Comic Sans MS", cursive';
  ctx.fillText('greetings from wonderloop', 44, 74);
  ctx.fillStyle = INK;
  ctx.font = '400 46px Gaegu, "Comic Sans MS", cursive';
  const msg = opts.message.trim() || 'wish you were here. the creatures say hi.';
  wrap(ctx, msg.slice(0, POSTCARD_MAX), 670).slice(0, 6).forEach((l, i) => ctx.fillText(l, 44, 150 + i * 52));
  ctx.restore();

  drawStamp(ctx, opts.stamp, 1010, 180);
}

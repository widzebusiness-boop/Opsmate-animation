import * as THREE from 'three';

export type CardIcon =
  | 'message'
  | 'users'
  | 'rupee'
  | 'calendar'
  | 'box'
  | 'check';

export type CardData = {
  icon: CardIcon;
  title: string;
  sub: string;
  badge: string;
  tone: 'warn' | 'ok';
};

export const BEFORE_CARDS: CardData[] = [
  {
    icon: 'message',
    title: 'Customer Messages',
    sub: '3 unread replies',
    badge: 'UNREAD',
    tone: 'warn',
  },
  {
    icon: 'users',
    title: 'Leads',
    sub: '5 leads need follow-up',
    badge: 'PENDING',
    tone: 'warn',
  },
  {
    icon: 'rupee',
    title: 'Payments',
    sub: '₹24,000 overdue',
    badge: 'OVERDUE',
    tone: 'warn',
  },
  {
    icon: 'calendar',
    title: 'Appointments',
    sub: '2 appointments pending',
    badge: 'PENDING',
    tone: 'warn',
  },
  {
    icon: 'box',
    title: 'Inventory',
    sub: 'Stock running low',
    badge: 'LOW STOCK',
    tone: 'warn',
  },
  {
    icon: 'check',
    title: 'Tasks',
    sub: '7 tasks unfinished',
    badge: 'OPEN',
    tone: 'warn',
  },
];

export const AFTER_CARDS: CardData[] = [
  {
    icon: 'message',
    title: 'Customer Replies Ready',
    sub: 'Every message answered',
    badge: 'REPLIED',
    tone: 'ok',
  },
  {
    icon: 'users',
    title: '5 Follow-ups Scheduled',
    sub: 'Every lead has a next step',
    badge: 'SCHEDULED',
    tone: 'ok',
  },
  {
    icon: 'rupee',
    title: 'Payment Reminders Tracked',
    sub: '₹24,000 · reminders running',
    badge: 'TRACKED',
    tone: 'ok',
  },
  {
    icon: 'calendar',
    title: 'Appointments Confirmed',
    sub: '2 appointments confirmed',
    badge: 'CONFIRMED',
    tone: 'ok',
  },
  {
    icon: 'box',
    title: 'Stock Alert with Action',
    sub: 'Reorder triggered automatically',
    badge: 'ACTION SET',
    tone: 'ok',
  },
  {
    icon: 'check',
    title: 'Daily Tasks Organised',
    sub: '7 tasks on today\u2019s plan',
    badge: 'ORGANISED',
    tone: 'ok',
  },
];

const TONE = {
  warn: { main: '#fb7185', soft: '#f43f5e', glow: 'rgba(244,63,94,0.55)' },
  ok: { main: '#4ade80', soft: '#22c55e', glow: 'rgba(34,197,94,0.5)' },
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  icon: CardIcon,
  cx: number,
  cy: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = r * 0.16;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const s = r / 40;
  ctx.scale(s, s);

  if (icon === 'message') {
    ctx.beginPath();
    ctx.roundRect(-26, -22, 52, 38, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, 16);
    ctx.lineTo(-2, 16);
    ctx.lineTo(-14, 30);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'users') {
    ctx.beginPath();
    ctx.arc(0, -12, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 26);
    ctx.quadraticCurveTo(-22, 4, 0, 4);
    ctx.quadraticCurveTo(22, 4, 22, 26);
    ctx.stroke();
  } else if (icon === 'rupee') {
    ctx.lineWidth = r * 0.2;
    ctx.beginPath();
    ctx.moveTo(9, -24);
    ctx.lineTo(-12, -24);
    ctx.lineTo(-12, 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(9, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, 9);
    ctx.lineTo(9, 9);
    ctx.stroke();
  } else if (icon === 'calendar') {
    ctx.beginPath();
    ctx.roundRect(-26, -20, 52, 46, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.lineTo(26, -6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-15, -28);
    ctx.lineTo(-15, -13);
    ctx.moveTo(15, -28);
    ctx.lineTo(15, -13);
    ctx.stroke();
  } else if (icon === 'box') {
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(26, -14);
    ctx.lineTo(26, 14);
    ctx.lineTo(0, 26);
    ctx.lineTo(-26, 14);
    ctx.lineTo(-26, -14);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, -14);
    ctx.lineTo(0, -1);
    ctx.lineTo(26, -14);
    ctx.moveTo(0, -1);
    ctx.lineTo(0, 26);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.lineTo(-6, 18);
    ctx.lineTo(22, -16);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return lines.length;
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxSize: number,
  maxWidth: number,
  minSize = 40,
) {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `800 ${size}px Inter, "Segoe UI", system-ui, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

export function drawCardTexture(data: CardData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;
  const tone = TONE[data.tone];

  // panel
  const grad = ctx.createLinearGradient(0, 0, 1024, 576);
  grad.addColorStop(0, 'rgba(18, 24, 48, 0.94)');
  grad.addColorStop(0.55, 'rgba(9, 12, 28, 0.94)');
  grad.addColorStop(1, 'rgba(14, 10, 34, 0.94)');
  roundRect(ctx, 6, 6, 1012, 564, 42);
  ctx.fillStyle = grad;
  ctx.fill();

  // top sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, 300);
  sheen.addColorStop(0, 'rgba(120, 160, 255, 0.16)');
  sheen.addColorStop(1, 'rgba(120, 160, 255, 0)');
  roundRect(ctx, 6, 6, 1012, 300, 42);
  ctx.fillStyle = sheen;
  ctx.fill();

  // border
  ctx.lineWidth = 7;
  ctx.strokeStyle = tone.main;
  ctx.globalAlpha = 0.85;
  roundRect(ctx, 6, 6, 1012, 564, 42);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // icon medallion
  ctx.beginPath();
  ctx.arc(126, 150, 74, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = tone.main;
  ctx.globalAlpha = 0.55;
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawIcon(ctx, data.icon, 126, 150, 74, tone.main);

  // title
  ctx.fillStyle = '#f5f7ff';
  const titleX = 236;
  const titleMaxW = 1024 - titleX - 60;
  const titleSize = fitFont(ctx, data.title, 88, titleMaxW);
  ctx.font = `800 ${titleSize}px Inter, "Segoe UI", system-ui, sans-serif`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(data.title, titleX, 178);

  // subtitle
  ctx.fillStyle = 'rgba(198, 210, 240, 0.86)';
  ctx.font = '500 54px Inter, "Segoe UI", system-ui, sans-serif';
  wrapText(ctx, data.sub, 60, 340, 900, 68);

  // badge
  const bw = 340;
  const bh = 86;
  const bx = 1024 - bw - 60;
  const by = 576 - bh - 48;
  roundRect(ctx, bx, by, bw, bh, 43);
  ctx.fillStyle = tone.glow;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = tone.main;
  ctx.stroke();
  ctx.fillStyle = tone.main;
  ctx.font = '800 46px Inter, "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.badge, bx + bw / 2, by + 59);
  ctx.textAlign = 'left';

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function drawLabelTexture(
  title: string,
  lines: string[],
  accent: string,
  opts: { width?: number; height?: number } = {},
): THREE.CanvasTexture {
  const W = opts.width ?? 768;
  const H = opts.height ?? 384;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(10, 14, 32, 0.9)');
  grad.addColorStop(1, 'rgba(6, 8, 22, 0.86)');
  roundRect(ctx, 4, 4, W - 8, H - 8, 26);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.6;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = accent;
  ctx.font = '800 58px Inter, "Segoe UI", system-ui, sans-serif';
  ctx.fillText(title, 40, 84);

  ctx.fillStyle = 'rgba(214, 224, 255, 0.9)';
  ctx.font = '600 40px Inter, "Segoe UI", system-ui, sans-serif';
  lines.forEach((l, i) => ctx.fillText(l, 40, 158 + i * 52));

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

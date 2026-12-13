/** Short particle bursts drawn on a full-screen overlay canvas. */
import { fitCanvas, rand, reducedMotion } from './motion.js';

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  spin: number;
  angle: number;
  color: string;
}

const COLORS = ['#3dff8a', '#a7ffcf', '#ffffff', '#38c6ff', '#ffd23f'];
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let bits: Bit[] = [];
let animating = false;

function ensureCanvas(): void {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.className = 'burst-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  ctx = fitCanvas(canvas);
  new ResizeObserver(() => (ctx = canvas ? fitCanvas(canvas) : null)).observe(canvas);
}

/** Burst from the centre of an element. `big` is for the all-done celebration. */
export function burst(from: Element, big = false): void {
  if (reducedMotion()) return;
  ensureCanvas();
  const r = from.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const n = big ? 160 : 26;
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2);
    const speed = big ? rand(3, 11) : rand(1.5, 5);
    bits.push({
      x: big ? rand(0, window.innerWidth) : cx,
      y: big ? rand(-40, window.innerHeight * 0.3) : cy,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - (big ? 2 : 1.5),
      life: 1,
      size: rand(3, big ? 8 : 6),
      spin: rand(-0.3, 0.3),
      angle: rand(0, Math.PI),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
  }
  if (!animating) {
    animating = true;
    requestAnimationFrame(tick);
  }
}

function tick(): void {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  for (const b of bits) {
    b.vy += 0.16;
    b.vx *= 0.985;
    b.x += b.vx;
    b.y += b.vy;
    b.angle += b.spin;
    b.life -= 0.012;
    ctx.save();
    ctx.globalAlpha = Math.max(0, b.life);
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
    ctx.restore();
  }
  bits = bits.filter((b) => b.life > 0 && b.y < window.innerHeight + 40);
  if (bits.length) requestAnimationFrame(tick);
  else {
    animating = false;
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  }
}

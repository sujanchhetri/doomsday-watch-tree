/**
 * Background energy field: green motes drift upward and are pushed away
 * by the pointer. Nearby motes link with faint lines.
 */
import { fitCanvas, rand, reducedMotion } from './motion.js';
export function startParticles(canvas) {
    if (reducedMotion())
        return;
    let ctx = fitCanvas(canvas);
    let w = canvas.clientWidth;
    let h = canvas.clientHeight;
    const pointer = { x: -9999, y: -9999 };
    const count = () => Math.round(Math.min(90, (w * h) / 16000));
    const spawn = (anywhere) => ({
        x: rand(0, w),
        y: anywhere ? rand(0, h) : h + 10,
        vx: rand(-0.15, 0.15),
        vy: rand(-0.55, -0.15),
        r: rand(0.6, 2.1),
        hue: Math.random() < 0.85 ? 145 : 200,
    });
    let motes = Array.from({ length: count() }, () => spawn(true));
    const resize = () => {
        ctx = fitCanvas(canvas);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        motes = Array.from({ length: count() }, () => spawn(true));
    };
    new ResizeObserver(resize).observe(canvas);
    window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
    });
    window.addEventListener('pointerleave', () => {
        pointer.x = pointer.y = -9999;
    });
    let running = true;
    document.addEventListener('visibilitychange', () => {
        running = !document.hidden;
        if (running)
            requestAnimationFrame(frame);
    });
    function frame() {
        if (!running || !ctx)
            return;
        ctx.clearRect(0, 0, w, h);
        for (const m of motes) {
            // Push away from the pointer.
            const dx = m.x - pointer.x;
            const dy = m.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 120 * 120) {
                const f = (1 - Math.sqrt(d2) / 120) * 0.6;
                m.vx += (dx / (Math.sqrt(d2) + 0.01)) * f;
                m.vy += (dy / (Math.sqrt(d2) + 0.01)) * f;
            }
            m.vx *= 0.96;
            m.vy = m.vy * 0.96 + -0.012;
            m.x += m.vx;
            m.y += m.vy;
            if (m.y < -10 || m.x < -20 || m.x > w + 20)
                Object.assign(m, spawn(false));
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${m.hue}, 100%, 62%, ${0.35 + m.r / 4})`;
            ctx.shadowColor = `hsl(${m.hue}, 100%, 60%)`;
            ctx.shadowBlur = 8;
            ctx.fill();
        }
        // Faint links between close motes.
        ctx.shadowBlur = 0;
        for (let i = 0; i < motes.length; i++) {
            for (let j = i + 1; j < motes.length; j++) {
                const a = motes[i];
                const b = motes[j];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < 90) {
                    ctx.strokeStyle = `rgba(61, 255, 138, ${(1 - d / 90) * 0.12})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

/** Live countdown to the release date (midnight in the viewer's own time zone). */

const pad = (n: number): string => String(n).padStart(2, '0');

export function startCountdown(): void {
  const el = document.querySelector<HTMLElement>('.countdown[data-release]');
  if (!el) return;
  const [y, m, d] = (el.dataset.release ?? '').split('-').map(Number);
  if (!y || !m || !d) return;
  const target = new Date(y, m - 1, d).getTime();

  const parts = {
    d: el.querySelector<HTMLElement>('[data-u=d]'),
    h: el.querySelector<HTMLElement>('[data-u=h]'),
    m: el.querySelector<HTMLElement>('[data-u=m]'),
    s: el.querySelector<HTMLElement>('[data-u=s]'),
  };

  const set = (node: HTMLElement | null, value: string): void => {
    if (!node || node.textContent === value) return;
    node.textContent = value;
    node.classList.remove('tick');
    void node.offsetWidth; // restart the flip animation
    node.classList.add('tick');
  };

  const render = (): void => {
    const left = target - Date.now();
    if (left <= 0) {
      el.classList.add('live');
      el.innerHTML = '<span class="now">Now in cinemas</span>';
      window.clearInterval(timer);
      return;
    }
    const s = Math.floor(left / 1000);
    set(parts.d, String(Math.floor(s / 86400)));
    set(parts.h, pad(Math.floor((s % 86400) / 3600)));
    set(parts.m, pad(Math.floor((s % 3600) / 60)));
    set(parts.s, pad(s % 60));
  };

  el.hidden = false;
  const timer = window.setInterval(render, 1000);
  render();
}

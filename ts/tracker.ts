/**
 * The "watched" tracker: remembers ticks in localStorage, fills the
 * progress bar and celebrates when every title is done.
 */
import { burst } from './confetti.js';

const KEY = 'doomsday-watch-tree:watched';

function load(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function save(ids: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage can be unavailable (private mode); ticking still works for this visit */
  }
}

export function startTracker(): void {
  const boxes = Array.from(document.querySelectorAll<HTMLInputElement>('.leaf input[type=checkbox]'));
  const fill = document.querySelector<HTMLElement>('.progress .meter i');
  const toast = document.querySelector<HTMLElement>('.toast');
  if (!boxes.length) return;

  const saved = new Set(load());
  for (const b of boxes) b.checked = saved.has(b.id);

  const update = (): number => {
    const done = boxes.filter((b) => b.checked).length;
    if (fill) fill.style.width = `${(done / boxes.length) * 100}%`;
    return done;
  };
  update();

  for (const b of boxes) {
    b.addEventListener('change', () => {
      save(boxes.filter((x) => x.checked).map((x) => x.id));
      const done = update();
      const card = b.nextElementSibling;
      if (b.checked && card) burst(card.querySelector('.num') ?? card);
      if (b.checked && done === boxes.length) {
        burst(document.body, true);
        if (toast) {
          toast.classList.add('show');
          window.setTimeout(() => toast.classList.remove('show'), 5000);
        }
      }
    });
  }

  document.querySelector('.reset')?.addEventListener('click', () => {
    for (const b of boxes) b.checked = false;
    save([]);
    update();
  });
}

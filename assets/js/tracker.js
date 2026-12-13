/**
 * The "watched" tracker: remembers ticks in localStorage, fills the
 * progress bar and celebrates when every title is done.
 */
import { burst } from './confetti.js';
const KEY = 'doomsday-watch-tree:watched';
function load() {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
    }
    catch {
        return [];
    }
}
function save(ids) {
    try {
        localStorage.setItem(KEY, JSON.stringify(ids));
    }
    catch {
        /* storage can be unavailable (private mode); ticking still works for this visit */
    }
}
export function startTracker() {
    const boxes = Array.from(document.querySelectorAll('.leaf input[type=checkbox]'));
    const fill = document.querySelector('.progress .meter i');
    const toast = document.querySelector('.toast');
    if (!boxes.length)
        return;
    const saved = new Set(load());
    for (const b of boxes)
        b.checked = saved.has(b.id);
    const update = () => {
        const done = boxes.filter((b) => b.checked).length;
        if (fill)
            fill.style.width = `${(done / boxes.length) * 100}%`;
        return done;
    };
    update();
    for (const b of boxes) {
        b.addEventListener('change', () => {
            save(boxes.filter((x) => x.checked).map((x) => x.id));
            const done = update();
            const card = b.nextElementSibling;
            if (b.checked && card)
                burst(card.querySelector('.num') ?? card);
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
        for (const b of boxes)
            b.checked = false;
        save([]);
        update();
    });
}

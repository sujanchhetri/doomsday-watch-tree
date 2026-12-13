/** Entry point: wires up every interactive piece of the page. */
import { startCountdown } from './countdown.js';
import { startReveal, startTilt } from './interactions.js';
import { startParticles } from './particles.js';
import { startTracker } from './tracker.js';

const fx = document.querySelector<HTMLCanvasElement>('#fx');
if (fx) startParticles(fx);

startTracker();
startCountdown();
startTilt('.card');
startReveal('.progress, footer');

document.documentElement.classList.add('js');

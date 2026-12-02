import { HEIGHT, WIDTH } from './config.js';
import { buttonAt, hitTestBed } from './render.js';

export function installInput(canvas, world, handlers) {
  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) * WIDTH / bounds.width, y: (event.clientY - bounds.top) * HEIGHT / bounds.height };
  }
  canvas.addEventListener('pointermove', event => {
    const { x, y } = point(event); world.hoverBed = hitTestBed(x, y);
    canvas.style.cursor = world.hoverBed >= 0 || buttonAt(x, y) ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const { x, y } = point(event);
    handlers.click(x, y, hitTestBed(x, y), buttonAt(x, y));
    canvas.focus();
  });
  window.addEventListener('keydown', event => {
    if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') handlers.endDay();
    else if (['1','2','3','4'].includes(key)) handlers.selectCrop(Number(key) - 1);
    else if (key === 'w') handlers.selectTool('water');
    else if (key === 'h') handlers.selectTool('harvest');
    else if (key === 'm') handlers.selectTool('mulch');
    else if (key === 'c') handlers.selectTool('compost');
    else if (key === 'escape') handlers.dismiss();
  });
}

// Taman Panen — input.js
// Keyboard dan mouse: gerakkan kursor bed, pilih alat dan benih, pakai alat,
// akhiri hari, dan mulai ulang. Satu-satunya file yang menyentuh event DOM.

import { COLS, ROWS, GARDEN_X, GARDEN_Y, BED_W, BED_H, BED_GAP_X, BED_GAP_Y } from './config.js';
import { cycleCrop } from './garden.js';

export function bedFromPoint(px, py) {
  const lx = px - GARDEN_X;
  const ly = py - GARDEN_Y;
  if (lx < 0 || ly < 0) return null;
  const col = Math.floor(lx / (BED_W + BED_GAP_X));
  const row = Math.floor(ly / (BED_H + BED_GAP_Y));
  if (col >= COLS || row >= ROWS) return null;
  const insideX = lx - col * (BED_W + BED_GAP_X);
  const insideY = ly - row * (BED_H + BED_GAP_Y);
  if (insideX > BED_W || insideY > BED_H) return null;
  return { col, row };
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

// Tombol-tombol di bilah bawah: alat, benih, dan "Akhiri Hari".
// render.js mengekspor letak persisnya lewat `hitZones`; di sini hanya bentuknya.
export function attachInput(canvas, hooks) {
  const onKey = (event) => {
    const k = event.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { hooks.move(-1, 0); event.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { hooks.move(1, 0); event.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') { hooks.move(0, -1); event.preventDefault(); }
    else if (k === 'ArrowDown' || k === 's' || k === 'S') { hooks.move(0, 1); event.preventDefault(); }
    else if (k === ' ') { hooks.use(); event.preventDefault(); }
    else if (k === 'Enter') { hooks.confirm(); event.preventDefault(); }
    else if (k === '1') hooks.tool('seed');
    else if (k === '2') hooks.tool('water');
    else if (k === '3') hooks.tool('harvest');
    else if (k === '4') hooks.cycleCrop(1);
    else if (k === 'n' || k === 'N') hooks.endDay();
    else if (k === 'r' || k === 'R') hooks.restart();
    else if (k === 'Tab') { hooks.cycleCrop(1); event.preventDefault(); }
  };
  window.addEventListener('keydown', onKey);

  const onMove = (event) => {
    const p = canvasPoint(canvas, event);
    hooks.hover(p.x, p.y);
  };
  canvas.addEventListener('mousemove', onMove);

  const onClick = (event) => {
    const p = canvasPoint(canvas, event);
    hooks.click(p.x, p.y);
  };
  canvas.addEventListener('mousedown', onClick);

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    hooks.cycleCrop(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('mousemove', onMove);
    canvas.removeEventListener('mousedown', onClick);
  };
}

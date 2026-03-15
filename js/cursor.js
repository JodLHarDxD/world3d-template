/* ═══════════════════════════════════════════════
   cursor.js — custom cursor with lagging ring
   ═══════════════════════════════════════════════ */

const cur  = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  cur.style.left = mx + 'px';
  cur.style.top  = my + 'px';
});

/* cursor ring lags behind with lerp */
(function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animRing);
})();

/* cursor styles injected here so cursor.js is self-contained */
const style = document.createElement('style');
style.textContent = `
  #cursor {
    position: fixed;
    width: 8px; height: 8px;
    background: var(--silver);
    border-radius: 50%;
    pointer-events: none;
    z-index: 9999;
    transform: translate(-50%, -50%);
    transition: width .15s, height .15s;
  }
  #cursor-ring {
    position: fixed;
    width: 32px; height: 32px;
    border: 1px solid rgba(192,192,192,0.25);
    border-radius: 50%;
    pointer-events: none;
    z-index: 9998;
    transform: translate(-50%, -50%);
  }
`;
document.head.appendChild(style);

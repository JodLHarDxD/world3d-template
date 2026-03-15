/* ═══════════════════════════════════════════════
   background-orrery.js
   ─────────────────────────────────────────────
   Renders: dense dust particles + 3D orrery rings
   (tilted ellipses with orbital dots)

   TO SWAP THIS IN:
   In index.html replace:
     <script src="js/background/background-solar.js">
   with:
     <script src="js/background/background-orrery.js">
   Everything else stays the same.
   ═══════════════════════════════════════════════ */

window.BG = (() => {

  /* ── Default Config ───────────────────────── */
  const C = {
    /* Dust */
    pCount: 350,
    pSize:  0.8,
    pSpeed: 0.12,
    pAlpha: 0.35,
    pColor: [192, 192, 192],

    /* Orrery */
    oShow:  true,
    oRings: 4,
    oAlpha: 0.22,
    oSize:  220,
    oSpin:  0.0012,
    oLw:    0.7,
    oDots:  true,
    oColor: [192, 192, 192],
    oGlow:  true,

    /* Connections */
    cOn:   false,
    cDist: 100,
  };

  /* ── Ring Definitions ─────────────────────── */
  /* Each entry: radiusFactor, tiltX (depth squish),
     axisAngle (orbital plane rotation), speedFactor, dotCount */
  const RING_DEFS = [
    { rf: 1.00, tx: 0.18, ax: 0.0,  sf:  1.0,  dc: 2 },
    { rf: 0.75, tx: 0.55, ax: 1.1,  sf: -1.4,  dc: 1 },
    { rf: 0.88, tx: 0.32, ax: 2.3,  sf:  0.8,  dc: 2 },
    { rf: 0.55, tx: 0.72, ax: 0.7,  sf: -2.0,  dc: 1 },
    { rf: 1.15, tx: 0.12, ax: 1.8,  sf:  0.5,  dc: 1 },
    { rf: 0.65, tx: 0.45, ax: 3.0,  sf:  1.8,  dc: 2 },
    { rf: 0.92, tx: 0.62, ax: 0.4,  sf: -0.9,  dc: 1 },
    { rf: 1.20, tx: 0.28, ax: 2.0,  sf:  0.6,  dc: 1 },
  ];
  let ringAngles = RING_DEFS.map(() => Math.random() * Math.PI * 2);

  /* ── Canvas Setup ─────────────────────────── */
  const cv  = document.getElementById('hero-canvas');
  const ctx = cv.getContext('2d');
  let W, H;

  function resize() {
    W = cv.width  = window.innerWidth;
    H = cv.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); rebuildDust(); });

  /* ── Dust Particles ───────────────────────── */
  let dust = [];
  function rebuildDust() {
    dust = [];
    for (let i = 0; i < C.pCount; i++) {
      dust.push({
        x:     Math.random() * W,
        y:     Math.random() * H,
        vx:    (Math.random() - .5) * C.pSpeed,
        vy:    (Math.random() - .5) * C.pSpeed * 0.5,
        r:     C.pSize * (0.4 + Math.random() * 0.8),
        phase: Math.random() * Math.PI * 2,
        tw:    0.5 + Math.random() * 0.5,
      });
    }
  }
  rebuildDust();

  /* ── Render Loop ──────────────────────────── */
  let tick = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* vignette */
    const vg = ctx.createRadialGradient(W/2, H/2, H*0.05, W/2, H/2, H*0.9);
    vg.addColorStop(0, 'rgba(8,8,8,0)');
    vg.addColorStop(1, 'rgba(8,8,8,0.8)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    const cx = W * 0.62, cy = H * 0.5;   /* orrery center — right side */

    /* center glow */
    if (C.oShow && C.oGlow) {
      const [r, g, b] = C.oColor;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, C.oSize * 0.9);
      glow.addColorStop(0,   `rgba(${r},${g},${b},0.07)`);
      glow.addColorStop(0.4, `rgba(${r},${g},${b},0.03)`);
      glow.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, C.oSize * 0.9, 0, Math.PI*2); ctx.fill();

      /* nucleus dot */
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI*2);
      ctx.fillStyle = `rgba(${r},${g},${b},${C.oAlpha * 2.5})`;
      ctx.fill();
    }

    /* orrery rings */
    if (C.oShow) {
      const [or, og, ob] = C.oColor;
      RING_DEFS.slice(0, C.oRings).forEach((def, i) => {
        ringAngles[i] += C.oSpin * def.sf;
        const angle = ringAngles[i];
        const rx = C.oSize * def.rf;
        const ry = rx * def.tx;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(def.ax);

        /* ring ellipse */
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${or},${og},${ob},${C.oAlpha})`;
        ctx.lineWidth = C.oLw;
        ctx.stroke();

        /* orbital dots */
        if (C.oDots) {
          for (let d = 0; d < def.dc; d++) {
            const da = angle + (d / def.dc) * Math.PI * 2;
            const dx = Math.cos(da) * rx;
            const dy = Math.sin(da) * ry;

            /* depth scale: bottom of ellipse = closer = bigger & brighter */
            const depth = 0.4 + 0.9 * ((dy / ry + 1) / 2);
            const dotR  = Math.max(0.8, C.oLw * 2.2 * depth);
            const dotA  = Math.min(1, C.oAlpha * 3 * depth);

            ctx.beginPath(); ctx.arc(dx, dy, dotR, 0, Math.PI*2);
            ctx.fillStyle = `rgba(${or},${og},${ob},${dotA})`;
            ctx.fill();

            /* dot halo */
            const halo = ctx.createRadialGradient(dx, dy, 0, dx, dy, dotR * 6);
            halo.addColorStop(0, `rgba(${or},${og},${ob},${dotA * 0.35})`);
            halo.addColorStop(1, 'rgba(8,8,8,0)');
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(dx, dy, dotR * 6, 0, Math.PI*2); ctx.fill();
          }
        }
        ctx.restore();
      });
    }

    /* connection lines */
    if (C.cOn) {
      const [pr, pg, pb] = C.pColor;
      for (let i = 0; i < dust.length; i++) {
        for (let j = i + 1; j < dust.length; j++) {
          const ddx = dust[i].x - dust[j].x;
          const ddy = dust[i].y - dust[j].y;
          const dd  = Math.sqrt(ddx*ddx + ddy*ddy);
          if (dd < C.cDist) {
            ctx.beginPath();
            ctx.moveTo(dust[i].x, dust[i].y);
            ctx.lineTo(dust[j].x, dust[j].y);
            ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(1 - dd/C.cDist) * C.pAlpha * 0.4})`;
            ctx.lineWidth = 0.3;
            ctx.stroke();
          }
        }
      }
    }

    /* dust */
    const [pr, pg, pb] = C.pColor;
    dust.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W;  if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;  if (p.y > H) p.y = 0;
      const a = C.pAlpha * (0.3 + 0.7 * p.tw * Math.abs(Math.sin(tick * 0.022 + p.phase)));
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(${pr},${pg},${pb},${a})`;
      ctx.fill();
    });

    tick++;
    requestAnimationFrame(draw);
  }
  draw();

  /* ── Read Config From Panel ───────────────── */
  function hexToRgb(h) {
    return [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  }

  function onConfig() {
    C.pCount = +document.getElementById('p-count').value;
    C.pSize  = +document.getElementById('p-size').value;
    C.pSpeed = +document.getElementById('p-speed').value;
    C.pAlpha = +document.getElementById('p-alpha').value;
    C.pColor = hexToRgb(document.getElementById('p-color').value);

    C.oShow  = document.getElementById('o-show').value === '1';
    C.oRings = +document.getElementById('o-rings').value;
    C.oAlpha = +document.getElementById('o-alpha').value;
    C.oSize  = +document.getElementById('o-size').value;
    C.oSpin  = +document.getElementById('o-spin').value;
    C.oLw    = +document.getElementById('o-lw').value;
    C.oDots  = document.getElementById('o-dots').value === '1';
    C.oColor = hexToRgb(document.getElementById('o-color').value);
    C.oGlow  = document.getElementById('o-glow').value === '1';

    C.cOn   = document.getElementById('c-on').value === '1';
    C.cDist = +document.getElementById('c-dist').value;

    /* update readout labels */
    [['p-count',C.pCount],['p-size',C.pSize.toFixed(1)],['p-speed',C.pSpeed.toFixed(2)],
     ['p-alpha',C.pAlpha.toFixed(2)],['o-rings',C.oRings],['o-alpha',C.oAlpha.toFixed(2)],
     ['o-size',C.oSize],['o-spin',C.oSpin.toFixed(4)],['o-lw',C.oLw.toFixed(1)],
     ['c-dist',C.cDist],['p-color',document.getElementById('p-color').value]
    ].forEach(([id, val]) => {
      const el = document.getElementById('v-' + id);
      if (el) el.textContent = val;
    });

    rebuildDust();
  }

  /* ── Config Panel HTML ────────────────────── */
  const configHTML = `
    <div class="cfg-group">
      <div class="cfg-group-label">Dust Particles</div>
      <div class="cfg-row"><label>Count</label><input type="range" id="p-count" min="50" max="800" value="350"><span class="cfg-val" id="v-p-count">350</span></div>
      <div class="cfg-row"><label>Size</label><input type="range" id="p-size" min="0.2" max="3" step="0.1" value="0.8"><span class="cfg-val" id="v-p-size">0.8</span></div>
      <div class="cfg-row"><label>Speed</label><input type="range" id="p-speed" min="0.01" max="0.5" step="0.01" value="0.12"><span class="cfg-val" id="v-p-speed">0.12</span></div>
      <div class="cfg-row"><label>Opacity</label><input type="range" id="p-alpha" min="0.02" max="0.8" step="0.01" value="0.35"><span class="cfg-val" id="v-p-alpha">0.35</span></div>
      <div class="cfg-row"><label>Color</label><input type="color" id="p-color" value="#c0c0c0"><span class="cfg-val" id="v-p-color">#c0c0c0</span></div>
    </div>

    <div class="cfg-group">
      <div class="cfg-group-label">Orrery Structure</div>
      <div class="cfg-row"><label>Visible</label><select id="o-show"><option value="1">On</option><option value="0">Off</option></select></div>
      <div class="cfg-row"><label>Ring Count</label><input type="range" id="o-rings" min="1" max="8" value="4"><span class="cfg-val" id="v-o-rings">4</span></div>
      <div class="cfg-row"><label>Opacity</label><input type="range" id="o-alpha" min="0.02" max="0.6" step="0.01" value="0.22"><span class="cfg-val" id="v-o-alpha">0.22</span></div>
      <div class="cfg-row"><label>Size</label><input type="range" id="o-size" min="80" max="500" value="220"><span class="cfg-val" id="v-o-size">220</span></div>
      <div class="cfg-row"><label>Spin Speed</label><input type="range" id="o-spin" min="0.0001" max="0.008" step="0.0001" value="0.0012"><span class="cfg-val" id="v-o-spin">0.0012</span></div>
      <div class="cfg-row"><label>Line Width</label><input type="range" id="o-lw" min="0.2" max="2" step="0.1" value="0.7"><span class="cfg-val" id="v-o-lw">0.7</span></div>
      <div class="cfg-row"><label>Orbital Dots</label><select id="o-dots"><option value="1">On</option><option value="0">Off</option></select></div>
      <div class="cfg-row"><label>Color</label><input type="color" id="o-color" value="#c0c0c0"></div>
      <div class="cfg-row"><label>Center Glow</label><select id="o-glow"><option value="1">On</option><option value="0">Off</option></select></div>
    </div>

    <div class="cfg-group">
      <div class="cfg-group-label">Particle Connections</div>
      <div class="cfg-row"><label>Enable</label><select id="c-on"><option value="0">Off</option><option value="1">On</option></select></div>
      <div class="cfg-row"><label>Distance</label><input type="range" id="c-dist" min="40" max="200" value="100"><span class="cfg-val" id="v-c-dist">100</span></div>
    </div>
  `;

  /* ── Register with ConfigPanel ────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    ConfigPanel.mount({ name: 'Orrery', configHTML, onConfig });
  });

  return { name: 'Orrery', configHTML, onConfig };

})();

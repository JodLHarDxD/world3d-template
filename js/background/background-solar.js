/* ═══════════════════════════════════════════════
   background-solar.js
   ─────────────────────────────────────────────
   TO ACTIVATE: in index.html change:
     <script src="js/background/background-orrery.js">
   to:
     <script src="js/background/background-solar.js">
   ═══════════════════════════════════════════════ */

window.BG = (() => {

  const cv  = document.getElementById('hero-canvas');
  const ctx = cv.getContext('2d');
  let W, H;

  /* ── Sun Surface Particles ────────────────── */
  /* Store relative positions (offset from sun center) */
  let sunParticles = [];
  function buildSunParticles() {
    sunParticles = [];
    for (let i = 0; i < 4000; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 40;
      sunParticles.push({
        ox:   Math.cos(a) * r,  // offset x from center
        oy:   Math.sin(a) * r,  // offset y from center
        vx:   (Math.random() - .5) * 0.08,
        vy:   (Math.random() - .5) * 0.08,
        r:    Math.random() * 1.2 + 0.3,
        a:    Math.random() * 0.7 + 0.3,
        maxR: 40 + Math.random() * 8,
      });
    }
  }

  function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; buildSunParticles(); }
  resize();
  window.addEventListener('resize', resize);

  /* ── Planet Definitions ───────────────────── */
  const PLANETS = [
   { name: 'Mercury', color: '#b5b5b5', r: 3,   orbit: 120,  tilt: 0.15, speed: 4.1,  moons: 0, axisAngle: 1.5, axisDrift: 0.008 },
   { name: 'Venus',   color: '#e8cda0', r: 5,   orbit: 190,  tilt: 0.22, speed: 2.6,  moons: 0, axisAngle: 1.8, axisDrift: 0.005 },
   { name: 'Earth',   color: '#4fa3e0', r: 5.5, orbit: 250,  tilt: 0.28, speed: 1.6,  moons: 1, axisAngle: 1.4, axisDrift: 0.003 },
   { name: 'Mars',    color: '#c1440e', r: 4,   orbit: 320,  tilt: 0.18, speed: 1.53, moons: 0, axisAngle: 2.1, axisDrift: 0.006 },
   { name: 'Jupiter', color: '#c88b3a', r: 14,  orbit: 400,  tilt: 0.12, speed: 1.8, moons: 2, axisAngle: 0.4, axisDrift: 0.002 },
   { name: 'Saturn',  color: '#e4d191', r: 11,  orbit: 560,  tilt: 0.35, speed: 1.03, moons: 1, axisAngle: 3.0, axisDrift: 0.001 },
   { name: 'Uranus',  color: '#7ad1e8', r: 9,   orbit: 600,  tilt: 0.25, speed: 1.0,  moons: 2, axisAngle: 1.7, axisDrift: 0.004 },
   { name: 'Neptune', color: '#4b70dd', r: 8.5, orbit: 650,  tilt: 0.2,  speed: 1.0,  moons: 1, axisAngle: 2.5, axisDrift: 0.003 },
   { name: 'Pluto',   color: '#9e7c6c', r: 2.5, orbit: 450,  tilt: 0.1,  speed: 0.8,  moons: 0, axisAngle: 0.9, axisDrift: 0.007 },
   { name: 'Eris',    color: '#3b1919ff', r: 2.8, orbit: 400,  tilt: 0.15, speed: 1.0,  moons: 0, axisAngle: 1.2, axisDrift: 0.005 },
   { name: 'Haumea',  color: '#14212cff', r: 3.2, orbit: 480,  tilt: 0.18, speed: 0.7,  moons: 0, axisAngle: 1.9, axisDrift: 0.004 },
   { name: 'Makemake', color: '#7c1f43ff', r: 3,   orbit: 420,  tilt: 0.12, speed: 1.0,  moons: 0, axisAngle: 2.3, axisDrift: 0.006 },
   { name: 'Ceres',   color: '#582828ff', r: 4,   orbit: 550,  tilt: 0.1,  speed: 1.2,  moons: 0, axisAngle: 1.6, axisDrift: 0.005 },
   { name: 'Pallas',  color: '#8b992cff', r: 3.5, orbit: 680,  tilt: 0.08, speed: 1.4,  moons: 0, axisAngle: 1.3, axisDrift: 0.007 },
   { name: 'Vesta',   color: '#21a121ff', r: 3.8, orbit: 230,  tilt: 0.05, speed: 1.8,  moons: 0, axisAngle: 1.1, axisDrift: 0.004 },
   { name: 'Psyche',  color: '#256ba3ff', r: 3.6, orbit: 570,  tilt: 0.12, speed: 1.5,  moons: 0, axisAngle: 1.4, axisDrift: 0.006 },
   { name: 'Orcus',   color: '#bd822aff', r: 3.2, orbit: 600,  tilt: 0.2,  speed: 0.9,  moons: 1, axisAngle: 2.0, axisDrift: 0.005 },
   
  ];

  let angles = PLANETS.map(() => Math.random() * Math.PI * 2);

  /* ── Config State ─────────────────────────── */
  const C = {
    starCount:   600,
    orbitAlpha:  0.005,
    planetAlpha: 2.0,
    speed:       4.0,
    showOrbits:  true,
    showLabels:  false,
    sunGlow:     true,
  };

  /* ── Star Field ───────────────────────────── */
  let stars = [];
  function buildStars() {
    stars = [];
    for (let i = 0; i < C.starCount; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 0.9 + 0.1,
        a: Math.random(),
        brightness: 0.2 + Math.random() * 0.6,  // base brightness varies per star
        twinkleSpeed: 0.08 + Math.random() * 0.12,  // each star twinkles at different speed
      });
    }
  }
  buildStars();

  /* ── Scroll Tracking for Interactive Solar System ── */
  let scrollOffset = 0;
  let targetScrollOffset = 0;
  const scrollSensitivity = 0.14; // how much the sun moves relative to scroll
  
  window.addEventListener('scroll', () => {
    targetScrollOffset = window.scrollY * scrollSensitivity;
  });

  /* ── Render Loop ──────────────────────────── */
  let tick = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* smooth scroll interpolation */
    scrollOffset += (targetScrollOffset - scrollOffset) * 0.06;

    /* base center + scroll offset */
    const cx = W * 0.62;
    const cy = H * 0.48 + scrollOffset;

    /* ── Star Field with FAST realistic twinkle ─── */
    stars.forEach(s => {
      /* Layer multiple frequencies for realistic twinkle — using per-star speed */
      const fastFlicker = Math.sin(tick * s.twinkleSpeed * 1.8 + s.a * 50) * 0.35;
      const medFlicker = Math.sin(tick * s.twinkleSpeed + s.a * 30) * 0.25;
      const slowPulse = Math.sin(tick * 0.015 + s.a * 10) * 0.1;
      
      /* Random sharp twinkle spikes — like real stars scintillating */
      const spike = Math.random() < 0.012 ? 0.5 : 0;
      
      /* Combine for realistic star twinkle, using per-star base brightness */
      const a = Math.max(0.08, Math.min(1, s.brightness + fastFlicker + medFlicker + slowPulse + spike));
      
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220,220,240,${a})`; ctx.fill();
    });

    /* ── Sun ─────────────────────────────────────
       Layer order (back to front):
       1. Deep space light spill
       2. Outer corona glow
       3. Inner corona glow
       4. Corona spikes
       5. Surface particle accumulation
       6. White-hot core
    ──────────────────────────────────────────── */
    if (C.sunGlow) {

      // 1. DEEP SPACE LIGHT SPILL
      const spill = ctx.createRadialGradient(cx, cy, 100, cx, cy, 480);
      spill.addColorStop(0,   'rgba(255,200,80,0.06)');
      spill.addColorStop(0.4, 'rgba(196, 137, 82, 0.03)');
      spill.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = spill;
      ctx.beginPath(); ctx.arc(cx, cy, 380, 0, Math.PI * 2); ctx.fill();

      // 2. OUTER CORONA GLOW
      const coronaOuter = ctx.createRadialGradient(cx, cy, 50, cx, cy, 120);
      coronaOuter.addColorStop(0,   'rgba(255,180,40,0.22)');
      coronaOuter.addColorStop(0.5, 'rgba(255,120,10,0.10)');
      coronaOuter.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = coronaOuter;
      ctx.beginPath(); ctx.arc(cx, cy, 120, 0, Math.PI * 2); ctx.fill();

      // 3. INNER CORONA GLOW
      const coronaInner = ctx.createRadialGradient(cx, cy, 50, cx, cy, 70);
      coronaInner.addColorStop(0,   'rgba(255,240,180,0.9)');
      coronaInner.addColorStop(0.4, 'rgba(255,200,80,0.55)');
      coronaInner.addColorStop(0.8, 'rgba(255,120,20,0.25)');
      coronaInner.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = coronaInner;
      ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();

      // 4. CORONA SPIKES
      const spikeCount = 18;
      for (let s = 0; s < spikeCount; s++) {
        const sAngle = (s / spikeCount) * Math.PI * 2 + tick * 0.003;
        const sLen   = 60 + 40 * Math.sin(tick * 0.08 + s * 1.3);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sAngle);
        const spike = ctx.createLinearGradient(0, 0, sLen, 1);
        spike.addColorStop(0,   'rgba(255,220,120,0.18)');
        spike.addColorStop(0.4, 'rgba(255,180,60,0.07)');
        spike.addColorStop(1,   'rgba(8,8,8,0)');
        ctx.fillStyle = spike;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(sLen, -2 + Math.sin(tick * 0.01 + s) * 1.5);
        ctx.lineTo(sLen,  2 + Math.sin(tick * 0.01 + s) * 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 5. SURFACE PARTICLE ACCUMULATION
    sunParticles.forEach(p => {
      p.ox += p.vx; p.oy += p.vy;
      const dist = Math.sqrt(p.ox ** 2 + p.oy ** 2);
      if (dist > p.maxR) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 13;
        p.ox = Math.cos(a) * r;
        p.oy = Math.sin(a) * r;
      }
      /* absolute position = sun center + offset */
      const px = cx + p.ox;
      const py = cy + p.oy;
      
      const t  = dist / 50;
      const pr = 500;
      const pg = Math.round(500 - t * 180);
      const pb = Math.round(300 - t * 180);
      const pa = (1 - t * 0.6) * p.a;
      ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pr},${pg},${pb},${pa})`; ctx.fill();
    });

    // 6. WHITE-HOT CORE
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 8);
    core.addColorStop(0,   'rgba(255,255,255,1.0)');
    core.addColorStop(0.5, 'rgba(255,250,220,0.9)');
    core.addColorStop(1,   'rgba(255,220,100,0.0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();

    /* ── Planets ────────────────────────────── */
    PLANETS.forEach((p, i) => {
      angles[i] += p.speed * 0.002 * C.speed;
      const oa  = angles[i];
      const orx = p.orbit;
      const ory = orx * p.tilt;

      // orbit ellipse
      if (C.showOrbits) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, orx, ory, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${C.orbitAlpha})`;
        ctx.lineWidth = 0.4; ctx.stroke();
      }

      // planet position
      const px = cx + Math.cos(oa) * orx;
      const py = cy + Math.sin(oa) * ory;

      // depth cue — closer = slightly larger
      const depth = 0.85 + 0.3 * ((py - cy) / ory + 1) / 2;

      ctx.beginPath(); ctx.arc(px, py, p.r * depth, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();

      // label
      if (C.showLabels) {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = '9px Space Mono, monospace';
        ctx.fillText(p.name, px + p.r + 4, py + 3);
      }
    });

    tick++;
    requestAnimationFrame(draw);
  }
  draw();

  /* ── Config ───────────────────────────────── */
  function onConfig() {
    C.starCount  = +document.getElementById('s-stars').value;
    C.orbitAlpha = +document.getElementById('s-orbitalpha').value;
    C.speed      = +document.getElementById('s-speed').value;
    C.showOrbits = document.getElementById('s-orbits').value === '1';
    C.showLabels = document.getElementById('s-labels').value === '1';
    C.sunGlow    = document.getElementById('s-glow').value === '1';
    ['s-stars', 's-orbitalpha', 's-speed'].forEach(id => {
      const el = document.getElementById('v-' + id);
      if (el) el.textContent = document.getElementById(id).value;
    });
    buildStars();
  }

  const configHTML = `
    <div class="cfg-group">
      <div class="cfg-group-label">Stars</div>
      <div class="cfg-row"><label>Count</label><input type="range" id="s-stars" min="50" max="800" value="600"><span class="cfg-val" id="v-s-stars">600</span></div>
    </div>
    <div class="cfg-group">
      <div class="cfg-group-label">Orbits</div>
      <div class="cfg-row"><label>Show</label><select id="s-orbits"><option value="1">On</option><option value="0">Off</option></select></div>
      <div class="cfg-row"><label>Opacity</label><input type="range" id="s-orbitalpha" min="0.02" max="0.5" step="0.01" value="0.15"><span class="cfg-val" id="v-s-orbitalpha">0.15</span></div>
    </div>
    <div class="cfg-group">
      <div class="cfg-group-label">Animation</div>
      <div class="cfg-row"><label>Speed</label><input type="range" id="s-speed" min="0.1" max="5" step="0.1" value="1"><span class="cfg-val" id="v-s-speed">1</span></div>
    </div>
    <div class="cfg-group">
      <div class="cfg-group-label">Display</div>
      <div class="cfg-row"><label>Labels</label><select id="s-labels"><option value="0">Off</option><option value="1">On</option></select></div>
      <div class="cfg-row"><label>Sun Glow</label><select id="s-glow"><option value="1">On</option><option value="0">Off</option></select></div>
    </div>
  `;

  document.addEventListener('DOMContentLoaded', () => {
    ConfigPanel.mount({ name: 'Solar System', configHTML, onConfig });
  });

  return { name: 'Solar System', configHTML, onConfig };

})();

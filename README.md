# WORLD3D — Premium 3D Asset Marketplace Template

A cinematic, dark-theme landing page template designed for 3D asset marketplaces, creative portfolios, and digital storefronts. Features an animated solar system background, film grain overlay, and fully modular architecture.

![WORLD3D Preview](assets/preview.png)

---

## ✨ Features

- **Animated Solar System Background** — Real-time canvas animation with planets, orbits, sun corona effects, and configurable parameters
- **Swappable Background System** — Modular architecture lets you swap between different animated backgrounds with one line change
- **Live Config Panel** — Real-time controls for tweaking animation parameters (star count, orbit visibility, speed, labels)
- **Film Grain Overlay** — Subtle SVG-based grain for that cinematic texture
- **Custom Cursor** — Smooth lagging ring cursor effect (auto-disabled on mobile)
- **Scroll Reveal Animations** — Elements fade up as they enter viewport
- **Fully Responsive** — Optimized for desktop, tablet, and mobile
- **Video Asset Cards** — Hover-activated overlays with smooth transitions
- **Marquee Banner** — Infinite scrolling feature list
- **Statistics Section** — Animated counters with accent styling
- **Dark Luxury Aesthetic** — Silver/monochrome palette with careful typography

---

## 📁 File Structure

```
world3d/
├── index.html                    ← Main HTML structure
├── README.md                     ← This file
├── LICENSE                       ← MIT License
│
├── assets/
│   ├── void-nebula.mp4          ← Sample video asset
│   ├── iron-cathedral.mp4       ← Sample video asset
│   └── ember-field.mp4          ← Sample video asset
│
├── css/
│   ├── base.css                 ← Design tokens, reset, buttons, animations
│   ├── nav.css                  ← Navigation bar styles
│   ├── hero.css                 ← Hero section layout + typography
│   ├── sections.css             ← All sections below hero + footer
│   └── config-panel.css         ← Live config panel styles
│
└── js/
    ├── cursor.js                ← Custom cursor (self-contained)
    ├── config-panel.js          ← Panel controller
    ├── scroll-reveal.js         ← Fade-up on scroll
    └── background/
        ├── background-solar.js  ← ACTIVE: Animated solar system
        └── background-orrery.js ← ALTERNATE: Dust + orbital rings
```

---

## 🚀 Quick Start

### Option 1: Local Development (Recommended)
```bash
# Using VS Code Live Server
1. Open folder in VS Code
2. Install "Live Server" extension
3. Right-click index.html → "Open with Live Server"
```

### Option 2: Any Local Server
```bash
# Python
python -m http.server 8000

# Node.js
npx serve .

# PHP
php -S localhost:8000
```

> ⚠️ **Important:** Don't open `index.html` directly via `file://` — browsers block local video loading. Use a local server.

---

## 🎨 Customization

### Design Tokens (css/base.css)

```css
:root {
  /* Colors */
  --silver:       #C0C0C0;
  --silver-dim:   #888888;
  --bg:           #080808;
  --bg2:          #0f0f0f;
  --bg3:          #161616;
  --text:         #e8e8e8;
  --text-dim:     #555555;

  /* Typography */
  --font-display: "Bebas Neue", sans-serif;
  --font-body:    "Cormorant Garamond", serif;
  --font-mono:    "Space Mono", monospace;

  /* Spacing */
  --page-x:    60px;
  --section-y: 120px;
}
```

### Swap Background Animation

In `index.html`, change the script source:

```html
<!-- Solar System (default) -->
<script src="js/background/background-solar.js" defer></script>

<!-- Orrery (dust + rings) -->
<script src="js/background/background-orrery.js" defer></script>
```

### Add Your Own Background

Create `js/background/background-yourname.js` following this pattern:

```javascript
window.BG = (() => {
  // Your canvas animation code here
  
  const configHTML = `
    <div class="cfg-group">
      <!-- Your config controls -->
    </div>
  `;
  
  function onConfig() {
    // Read values from controls, update animation
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    ConfigPanel.mount({ name: 'Your Background', configHTML, onConfig });
  });
  
  return { name: 'Your Background', configHTML, onConfig };
})();
```

---

## 🎬 Replace Video Assets

1. Add your `.mp4` files to the `assets/` folder
2. Update the `<source>` tags in `index.html`:

```html
<video autoplay muted loop playsinline>
  <source src="assets/your-video.mp4" type="video/mp4">
</video>
```

> **Tip:** Keep videos under 2MB each for fast loading. Use H.264 codec for maximum compatibility.

---

## 📱 Responsive Breakpoints

| Breakpoint | Target |
|------------|--------|
| `> 1024px` | Desktop |
| `768px - 1024px` | Tablet |
| `480px - 768px` | Mobile |
| `< 480px` | Small Mobile |

Custom cursor is automatically hidden on touch devices.

---

## 🔧 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

---

## 📄 License

MIT License — free for personal and commercial use. See `LICENSE` file.

---

## 🛠 Built With

- Vanilla HTML/CSS/JS (no frameworks)
- Google Fonts (Bebas Neue, Cormorant Garamond, Space Mono)
- Canvas 2D API for animations

---

## 💬 Support

Questions? Issues? Contact via Gumroad messages or open an issue on the product page.

---

**Made with 🖤 by JodL Hrs**

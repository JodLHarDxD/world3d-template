/* ═══════════════════════════════════════════════
   config-panel.js — panel controller
   Reads panel HTML from the active BG module.
   Each background module exposes:
     window.BG.configHTML  → string of .cfg-group divs
     window.BG.onConfig()  → called when any input changes
   ═══════════════════════════════════════════════ */

const ConfigPanel = (() => {
  let open = false;

  function toggle() {
    open = !open;
    document.getElementById('cfg-panel').classList.toggle('open', open);
  }

  /* Called by each background module after it loads */
  function mount(bgModule) {
    const panel = document.getElementById('cfg-panel');
    panel.innerHTML = `
      <div class="cfg-title">${bgModule.name || 'Scene Config'}</div>
      ${bgModule.configHTML}
    `;
    /* wire all inputs to bgModule.onConfig */
    panel.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input',  () => bgModule.onConfig());
      el.addEventListener('change', () => bgModule.onConfig());
    });
  }

  return { toggle, mount };
})();

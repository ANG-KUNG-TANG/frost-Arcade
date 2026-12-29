// Only enter native fullscreen on a player gesture. Keep the game state intact.
(() => {
  const root = document.documentElement;
  const button = document.querySelector('#expand');
  const native = () => document.fullscreenElement || document.webkitFullscreenElement;
  const active = () => !!native() || root.classList.contains('expanded');
  function sync() {
    const label = active() ? 'Exit fullscreen' : 'Fullscreen';
    button.title = label + ' (Shift+F)';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(active()));
    button.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" aria-hidden="true"><path fill="none" d="' +
      (active() ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6') + '"/></svg>';
  }
  async function exit() {
    root.classList.remove('expanded');
    if (native()) {
      try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document) } catch {}
    }
    sync();
  }
  async function toggle() {
    button.blur();
    if (active()) return exit();
    try {
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    } catch {
      root.classList.add('expanded');
      const note=document.createElement('div');
      note.textContent='Browser fullscreen unavailable. Using the full window.';
      note.style.cssText='position:fixed;top:10%;left:50%;transform:translateX(-50%);background:#132037;color:white;padding:12px;z-index:999;border-radius:10px;font:14px sans-serif;pointer-events:none';
      (document.querySelector('dialog[open]') || document.body).append(note);
      setTimeout(()=>note.remove(),3000);
    }
    sync();
  }
  window.playerScreen = {active,exit};
  button.onclick = toggle;
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('webkitfullscreenchange',sync);
  window.addEventListener('keydown', e=>{
    const arena=document.querySelector('#arena');
    if(arena && !arena.open)return;
    if(e.code==='KeyF'&&e.shiftKey&&!e.metaKey&&!e.ctrlKey){
      e.stopImmediatePropagation(); e.preventDefault();
      if(!e.repeat)toggle();
    } else if(e.key==='Escape'&&active()){
      e.stopImmediatePropagation(); e.preventDefault();exit();
    }
  },true);
  sync();
})();

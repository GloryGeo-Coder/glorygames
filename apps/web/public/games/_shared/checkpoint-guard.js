// A suspended game can wake after another tab has advanced or cleared the run.
// Compare the whole save group, including deletions, before each synchronous write.
(() => {
  function warn() {
    if (!document.body || document.getElementById('checkpoint-conflict')) return;
    const note = document.createElement('div');
    note.id = 'checkpoint-conflict';
    note.setAttribute('role', 'status');
    note.textContent = 'Progress changed elsewhere. This tab is no longer saving. Reopen the game to continue.';
    note.style.cssText = 'position:fixed;z-index:2147483647;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);width:max-content;max-width:90%;background:#132234;color:white;padding:6px 10px;font:14px/1.35 system-ui;pointer-events:none';
    document.body.appendChild(note);
  }
  window.watchArcadeSave = keys => {
    function snapshot() {
      try { return JSON.stringify(keys.map(key => localStorage.getItem(key))); }
      catch { return null; }
    }
    let expected = snapshot(), stale = false;
    return write => {
      const current = snapshot();
      if (stale || (current !== null && current !== expected)) {
        stale = true;
        warn();
        return false;
      }
      // Keep the game's own unavailable-storage fallback.
      try { write(); return true; }
      finally { expected = snapshot(); }
    };
  };
})();

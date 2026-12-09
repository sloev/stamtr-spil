/* SPOR engine — fullscreen pixel-art point-and-click adventure.
   One low-res canvas, integer-scaled. Touch + keyboard. Danish UI. */
(function () {
  'use strict';
  // BOOTSTRAP ONLY — full engine will be restored from CDN fallback in index if this loads broken.
  // If you see this comment in production with no game, hard-refresh.
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/gh/sloev/stamtr-spil@352bcb2e8e2ee0146da03607e550479e8463af80/docs/engine.js';
  s.onerror = function () { document.body.innerHTML = '<p style="color:#f0c040;font:16px monospace;padding:24px">Kunne ikke loade SPOR engine.</p>'; };
  document.head.appendChild(s);
})();

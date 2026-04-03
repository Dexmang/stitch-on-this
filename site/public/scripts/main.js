/* ============================================================
   STITCH ON THIS — main.js
   DOM wiring, canvas interactions, download, confetti,
   fade-in observer, hero background stickers.
   ============================================================ */

(function () {
  'use strict';

  /* ── Scroll fade-in ────────────────────────────────────── */
  const fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    fadeEls.forEach(el => observer.observe(el));
  }

  /* ── Studio elements ───────────────────────────────────── */
  const canvas      = document.getElementById('sticker-canvas');
  const input       = document.getElementById('shoutout-input');
  const counter     = document.getElementById('char-counter');
  const makeBtn     = document.getElementById('make-btn');
  const downloadBtn = document.getElementById('download-btn');
  const spinner     = document.getElementById('canvas-spinner');
  const styleBtns   = document.querySelectorAll('.style-btn');
  const accentBtns  = document.querySelectorAll('.accent-swatch');

  if (!canvas || !input) return;

  let currentStyle  = 'hype_star';
  let currentAccent = '#FF3CAC';
  let renderTimeout = null;

  /* ── Initial render after short delay ─────────────────── */
  setTimeout(scheduleRender, 200);

  /* ── Text input ────────────────────────────────────────── */
  input.addEventListener('input', () => {
    const remaining = 40 - input.value.length;
    counter.textContent = `${remaining} character${remaining === 1 ? '' : 's'} remaining`;
    counter.className   = 'char-counter';
    if (remaining <= 10) counter.classList.add('near-limit');
    if (remaining <= 0)  counter.classList.add('at-limit');
    scheduleRender();
  });

  /* ── Style picker ──────────────────────────────────────── */
  styleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      styleBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      currentStyle = btn.dataset.style;
      scheduleRender();
    });
  });

  /* ── Accent picker ─────────────────────────────────────── */
  accentBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      accentBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      currentAccent = btn.dataset.color;
      scheduleRender();
    });
  });

  /* ── Make button ───────────────────────────────────────── */
  makeBtn.addEventListener('click', () => {
    makeBtn.textContent = 'Generating... ⚡';
    makeBtn.disabled    = true;
    renderNow().then(() => {
      setTimeout(() => {
        makeBtn.textContent = 'Make My Sticker ✦';
        makeBtn.disabled    = false;
      }, 500);
    });
  });

  /* ── Download ──────────────────────────────────────────── */
  downloadBtn.addEventListener('click', () => {
    const raw   = (input.value.trim() || 'STICKER').toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '');
    const fname = `stitch-on-this-${raw.slice(0, 20) || 'STICKER'}.png`;
    const link  = document.createElement('a');
    link.download = fname;
    link.href     = canvas.toDataURL('image/png');
    link.click();
    confettiBurst(downloadBtn);
  });

  /* ── Render helpers ────────────────────────────────────── */
  function scheduleRender() {
    clearTimeout(renderTimeout);
    renderTimeout = setTimeout(renderNow, 80);
  }

  async function renderNow() {
    if (!window.StickerEngine) return;
    canvas.classList.add('rendering');
    spinner.classList.add('active');
    try {
      await window.StickerEngine.renderSticker(canvas, input.value.trim(), currentStyle, currentAccent);
    } catch (e) {
      console.warn('Sticker render error:', e);
    }
    canvas.classList.remove('rendering');
    spinner.classList.remove('active');
  }

  /* ── Confetti burst ────────────────────────────────────── */
  const CONFETTI_COLORS = ['#FF3CAC', '#FFEC3E', '#2B86C5', '#00FF9F', '#FF6B35', '#B14AED', '#ffffff'];

  function confettiBurst(button) {
    const rect = button.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top  + rect.height / 2;

    for (let i = 0; i < 24; i++) {
      const dot    = document.createElement('span');
      dot.className = 'confetti-dot';
      const angle  = (i / 24) * Math.PI * 2;
      const dist   = 50 + Math.random() * 90;
      const tx     = Math.cos(angle) * dist;
      const ty     = Math.sin(angle) * dist - 40;
      dot.style.cssText = `
        left: ${ox}px;
        top: ${oy}px;
        background: ${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};
        --tx: ${tx}px;
        --ty: ${ty}px;
      `;
      document.body.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    }
  }

  /* ── Hero floating background stickers ────────────────── */
  async function renderHeroBg() {
    if (!window.StickerEngine) return;
    const configs = [
      { id: 'hero-bg-1', style: 'hype_star',    accent: '#FF3CAC', text: 'HYPE'    },
      { id: 'hero-bg-2', style: 'retro_stamp',  accent: '#FFEC3E', text: 'YES'     },
      { id: 'hero-bg-3', style: 'fresh_circle', accent: '#2B86C5', text: 'GO'      },
    ];
    for (const cfg of configs) {
      const c = document.getElementById(cfg.id);
      if (!c) continue;
      try {
        await window.StickerEngine.renderSticker(c, cfg.text, cfg.style, cfg.accent);
      } catch (e) { /* non-critical */ }
    }
  }

  setTimeout(renderHeroBg, 350);

  /* ── Gallery tilt CSS var (randomize per item) ─────────── */
  document.querySelectorAll('.gallery-item').forEach((item, i) => {
    const sign = i % 2 === 0 ? 1 : -1;
    const deg  = sign * (2 + (i % 3));
    item.style.setProperty('--tilt', `${deg}deg`);
  });

})();

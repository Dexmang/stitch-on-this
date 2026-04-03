/* ============================================================
   STITCH ON THIS — Sticker Engine
   Canvas rendering for 5 sticker styles.
   Exposed as window.StickerEngine for is:inline compatibility.
   ============================================================ */

(function (global) {
  'use strict';

  /* ── Font Loading ──────────────────────────────────────── */
  let fontsReady = false;

  async function loadFonts() {
    if (fontsReady) return;
    try {
      const face = new FontFace(
        'Bangers',
        'url(https://fonts.gstatic.com/s/bangers/v24/FeVQS0BTqb0h60ACL5la2bxii28wYQ.woff2)'
      );
      await face.load();
      document.fonts.add(face);
      fontsReady = true;
    } catch (e) {
      // Fallback: wait for document.fonts.ready
      await document.fonts.ready;
      fontsReady = true;
    }
  }

  /* ── Style Registry ────────────────────────────────────── */
  const STICKER_STYLES = {
    hype_star:    { renderer: drawHypeStar    },
    fresh_circle: { renderer: drawFreshCircle },
    badge_mode:   { renderer: drawBadgeMode   },
    neon_glow:    { renderer: drawNeonGlow     },
    retro_stamp:  { renderer: drawRetroStamp  },
  };

  /* ── Public API ────────────────────────────────────────── */
  async function renderSticker(canvas, text, styleKey, accentColor) {
    await loadFonts();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const style = STICKER_STYLES[styleKey] || STICKER_STYLES.hype_star;
    style.renderer(ctx, text || 'YOUR TEXT', accentColor || '#FF3CAC', canvas.width, canvas.height);
  }

  /* ══════════════════════════════════════════════════════════
     RENDERER 1 — HYPE STAR
     12-point starburst, glow, radiating lines, sparkles
  ══════════════════════════════════════════════════════════ */
  function drawHypeStar(ctx, text, accent, W, H) {
    const cx = W / 2, cy = H / 2;
    const outerR = 228, innerR = 168, pts = 12;

    // Starburst fill
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const angle = (i * Math.PI) / pts - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle   = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur  = 32;
    ctx.fill();
    ctx.shadowBlur  = 0;

    // White border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth   = 5;
    ctx.stroke();
    ctx.restore();

    // Radiating lines
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth   = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 260 * Math.cos(angle), cy + 260 * Math.sin(angle));
      ctx.stroke();
      ctx.restore();
    }

    drawSparkles(ctx, '#ffffff', cx, cy, outerR - 18, 8);
    drawStickerText(ctx, text, cx, cy, '#ffffff', 'rgba(0,0,0,0.35)', 190);
    drawCornerStars(ctx, '#ffffff', W, H);
  }

  /* ══════════════════════════════════════════════════════════
     RENDERER 2 — FRESH CIRCLE
     Circle with gradient rainbow border + dashed inner ring
  ══════════════════════════════════════════════════════════ */
  function drawFreshCircle(ctx, text, accent, W, H) {
    const cx = W / 2, cy = H / 2, r = 212;

    // Fill
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle   = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur  = 40;
    ctx.fill();
    ctx.shadowBlur  = 0;
    ctx.restore();

    // Gradient border ring
    const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    grad.addColorStop(0,   '#00FFCB');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(1,   '#FF3CAC');
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth   = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner dashed ring
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth   = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    drawSparkles(ctx, '#ffffff', cx, cy, r - 32, 6);
    drawStickerText(ctx, text, cx, cy, '#ffffff', 'rgba(0,0,0,0.4)', 172);
    drawCornerStars(ctx, '#ffffff', W, H);
  }

  /* ══════════════════════════════════════════════════════════
     RENDERER 3 — BADGE MODE
     Shield shape with thick border + inner inset
  ══════════════════════════════════════════════════════════ */
  function drawBadgeMode(ctx, text, accent, W, H) {
    const cx = W / 2;

    function shieldPath(ctx, scale) {
      const s = scale || 1;
      const ox = cx, oy = 50 * s + (1 - s) * 80;
      const w = 170 * s, top = oy, mid = H * 0.52, bot = H * 0.88;
      ctx.beginPath();
      ctx.moveTo(ox, top);
      ctx.lineTo(ox + w, top + 40 * s);
      ctx.lineTo(ox + w, mid);
      ctx.bezierCurveTo(ox + w, mid + 100 * s, ox + 80 * s, mid + 150 * s, ox, bot);
      ctx.bezierCurveTo(ox - 80 * s, mid + 150 * s, ox - w, mid + 100 * s, ox - w, mid);
      ctx.lineTo(ox - w, top + 40 * s);
      ctx.closePath();
    }

    // Main shield
    ctx.save();
    shieldPath(ctx, 1);
    ctx.fillStyle   = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur  = 28;
    ctx.fill();
    ctx.shadowBlur  = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth   = 8;
    ctx.stroke();
    ctx.restore();

    // Inner inset border
    ctx.save();
    shieldPath(ctx, 0.84);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth   = 2.5;
    ctx.stroke();
    ctx.restore();

    // Top star decoration
    ctx.save();
    ctx.fillStyle    = '#ffffff';
    ctx.globalAlpha  = 0.8;
    ctx.font         = '28px serif';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', cx, 90);
    ctx.restore();

    drawStickerText(ctx, text, cx, H * 0.52 + 10, '#ffffff', 'rgba(0,0,0,0.35)', 150);
    drawSparkles(ctx, '#ffffff', cx, H * 0.52, 140, 4);
  }

  /* ══════════════════════════════════════════════════════════
     RENDERER 4 — NEON GLOW
     Dark rounded rect with multi-pass neon border
  ══════════════════════════════════════════════════════════ */
  function drawNeonGlow(ctx, text, accent, W, H) {
    // Black bg
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const pw = 420, ph = 310, rx = 24;
    const px = (W - pw) / 2, py = (H - ph) / 2;

    // Panel bg
    roundRect(ctx, px, py, pw, ph, rx);
    ctx.fillStyle = '#0a0a0a';
    ctx.fill();

    // Multi-pass glow
    for (let i = 5; i >= 1; i--) {
      roundRect(ctx, px, py, pw, ph, rx);
      ctx.strokeStyle = accent;
      ctx.lineWidth   = 2 + i * 3;
      ctx.globalAlpha = 0.06 * i;
      ctx.shadowColor = accent;
      ctx.shadowBlur  = 14 + i * 8;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur  = 0;

    // Solid border
    roundRect(ctx, px, py, pw, ph, rx);
    ctx.strokeStyle = accent;
    ctx.lineWidth   = 3;
    ctx.shadowColor = accent;
    ctx.shadowBlur  = 14;
    ctx.stroke();
    ctx.shadowBlur  = 0;

    // Scan lines
    for (let y = py + 8; y < py + ph; y += 8) {
      ctx.save();
      ctx.globalAlpha = 0.04;
      ctx.fillStyle   = accent;
      ctx.fillRect(px + 2, y, pw - 4, 1.5);
      ctx.restore();
    }

    drawNeonBrackets(ctx, accent, px, py, pw, ph);
    drawStickerText(ctx, text, W / 2, H / 2, accent, 'transparent', (pw / 2) - 20);
  }

  /* ══════════════════════════════════════════════════════════
     RENDERER 5 — RETRO STAMP
     Cream circle, dashed border, arched text, distress
  ══════════════════════════════════════════════════════════ */
  function drawRetroStamp(ctx, text, accent, W, H) {
    const cx = W / 2, cy = H / 2, r = 208;

    // Cream bg
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#F5E6D0';
    ctx.fill();

    // Outer dashed border
    ctx.setLineDash([14, 8]);
    ctx.strokeStyle = accent;
    ctx.lineWidth   = 10;
    ctx.stroke();
    ctx.setLineDash([]);

    // Inner solid ring
    ctx.beginPath();
    ctx.arc(cx, cy, r - 26, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.lineWidth   = 2.5;
    ctx.stroke();
    ctx.restore();

    // Arched top text
    drawArcText(ctx, 'OFFICIAL STICKER', cx, cy, r - 40, -1.1, 0.145, accent, '20px');

    // Main text (dark on cream)
    drawStickerText(ctx, text, cx, cy + 8, accent, '#F5E6D0', 158);

    // Stars bottom arc
    drawArcText(ctx, '✦  ✦  ✦  ✦  ✦', cx, cy, r - 40, 0.2, 0.13, accent, '18px');

    // Distress
    drawDistress(ctx, cx, cy, r - 26, accent);
  }

  /* ══════════════════════════════════════════════════════════
     SHARED HELPERS
  ══════════════════════════════════════════════════════════ */

  function drawStickerText(ctx, text, cx, cy, fillColor, strokeColor, maxHalfWidth) {
    const words  = text.toUpperCase().split(' ');
    const lines  = [];
    let   line   = '';
    let   fontSize = 76;

    ctx.font = `400 ${fontSize}px 'Bangers', Impact, serif`;

    // Word wrap
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxHalfWidth * 1.9 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    // Scale down for many lines
    if (lines.length >= 4)      fontSize = 48;
    else if (lines.length >= 3) fontSize = 58;
    else if (lines.length >= 2) fontSize = 68;

    ctx.font = `400 ${fontSize}px 'Bangers', Impact, serif`;
    const lineH  = fontSize * 1.1;
    const totalH = lines.length * lineH;
    const startY = cy - totalH / 2 + fontSize * 0.45;

    ctx.textAlign    = 'center';
    ctx.textBaseline = 'alphabetic';

    lines.forEach((l, i) => {
      const y = startY + i * lineH;
      if (strokeColor !== 'transparent') {
        ctx.save();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth   = 9;
        ctx.lineJoin    = 'round';
        ctx.strokeText(l, cx, y);
        ctx.restore();
      }
      ctx.fillStyle = fillColor;
      ctx.fillText(l, cx, y);
    });
  }

  function drawSparkles(ctx, color, cx, cy, r, count) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      ctx.save();
      ctx.fillStyle    = color;
      ctx.globalAlpha  = 0.7;
      ctx.font         = '18px serif';
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', x, y);
      ctx.restore();
    }
  }

  function drawCornerStars(ctx, color, W, H) {
    [[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]].forEach(([x, y]) => {
      ctx.save();
      ctx.fillStyle    = color;
      ctx.globalAlpha  = 0.55;
      ctx.font         = '22px serif';
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', x, y);
      ctx.restore();
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawNeonBrackets(ctx, color, x, y, w, h) {
    const len = 22;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth   = 4;
    ctx.shadowColor = color;
    ctx.shadowBlur  = 10;
    // Top-left
    ctx.beginPath(); ctx.moveTo(x + 8, y + 8 + len); ctx.lineTo(x + 8, y + 8); ctx.lineTo(x + 8 + len, y + 8); ctx.stroke();
    // Top-right
    ctx.beginPath(); ctx.moveTo(x + w - 8 - len, y + 8); ctx.lineTo(x + w - 8, y + 8); ctx.lineTo(x + w - 8, y + 8 + len); ctx.stroke();
    // Bottom-left
    ctx.beginPath(); ctx.moveTo(x + 8, y + h - 8 - len); ctx.lineTo(x + 8, y + h - 8); ctx.lineTo(x + 8 + len, y + h - 8); ctx.stroke();
    // Bottom-right
    ctx.beginPath(); ctx.moveTo(x + w - 8 - len, y + h - 8); ctx.lineTo(x + w - 8, y + h - 8); ctx.lineTo(x + w - 8, y + h - 8 - len); ctx.stroke();
    ctx.restore();
  }

  function drawArcText(ctx, text, cx, cy, r, startAngle, charSpacing, color, fontSize) {
    ctx.save();
    ctx.fillStyle    = color;
    ctx.font         = `400 ${fontSize} 'Bangers', Impact, serif`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    const chars = text.split('');
    chars.forEach((ch, i) => {
      const angle = startAngle + (i - chars.length / 2) * charSpacing;
      ctx.save();
      ctx.translate(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawDistress(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.globalAlpha = 0.065;
    ctx.fillStyle   = color;
    for (let i = 0; i < 130; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist  = Math.random() * r;
      const x     = cx + dist * Math.cos(angle);
      const y     = cy + dist * Math.sin(angle);
      const size  = Math.random() * 3 + 0.5;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ── Expose ────────────────────────────────────────────── */
  global.StickerEngine = { renderSticker, STICKER_STYLES };

})(window);

// The same scene timing and tile motion are used in hands.py.
function createHandsScene(canvas) {
  const ctx = canvas.getContext('2d', {alpha: false});
  const image = new Image();
  image.src = './hands-texture.png';
  const ready = image.decode();
  const duration = 18;
  function ease(value) {
    const x = Math.max(0, Math.min(1, value));
    return x * x * (3 - 2 * x);
  }
  function draw(t, glow) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 1280, 720);
    const drift = 660 * (1 - ease(t / 4.6));
    const scatter = ease((t - 14.1) / 3.5);
    ctx.globalAlpha = 1 - scatter;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 0 : 640;
      const dx = Math.round(side * drift);
      const dy = Math.round(side * 3 * Math.sin(t * 1.2));
      if (!scatter) {
        ctx.drawImage(image, x0, 0, 640, 720, x0 + dx, dy, 640, 720);
      } else if (scatter < 1) {
        for (let y = 96; y < 600; y += 24) {
          for (let x = x0; x < x0 + 640; x += 24) {
            const phase = (x + 2 * y) * 0.053;
            const ox = Math.round(scatter * (side * 120 + Math.sin(phase) * 88));
            const oy = Math.round(scatter * (Math.cos(phase * 1.3) * 100 - 42));
            const w = Math.min(24, x0 + 640 - x);
            ctx.drawImage(image, x, y, w, 24, x + dx + ox, y + dy + oy, w, 24);
          }
        }
      }
    }
    ctx.globalAlpha = 1;
    const pulse = ease((t - 4.7) / 1.1) * (1 - ease((t - 13.8) / 2)) *
      (0.82 + 0.18 * Math.sin(6 * t)) * glow;
    if (pulse <= 0) return;
    const cx = 640, cy = 362, radius = 29;
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    halo.addColorStop(0, 'rgba(255,228,190,' + Math.min(0.75, pulse * 0.42) + ')');
    halo.addColorStop(1, 'rgba(255,210,170,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx-radius, cy-radius, 2*radius, 2*radius);
    ctx.fillStyle = '#fff1db';
    ctx.globalAlpha = Math.min(1, pulse);
    ctx.font = 'bold 10px monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const glyphs = '.:+*';
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4 + t * 0.9;
      const r = Math.sqrt(i) * 1.75;
      ctx.fillText(glyphs[i % 4], cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.globalAlpha = 1;
  }
  return {ready, draw, duration};
}

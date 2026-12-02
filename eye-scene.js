function createEyeScene(canvas) {
  const ctx = canvas.getContext('2d', {alpha: false});
  const atlas = new Image();
  atlas.src = './eye-atlas.jpg?v=mono1';
  const width = canvas.width, height = canvas.height;
  const cx = width / 2, cy = height / 2;
  let seed = 73;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const stars = Array.from({length: 390}, () => ({
    angle: random() * 2 * Math.PI, depth: random(), spread: 0.25 + random() * 0.75,
    bright: random() < 0.19
  }));
  function ease(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }
  function draw(t, glow) {
    const dive = ease((t - 1.1) / 6.3) * (1 - ease((t - 16) / 3));
    const zoom = Math.exp(3.22 * dive);
    const interior = ease((dive - 0.53) / 0.30);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    if (interior < 1) {
      ctx.globalAlpha = 1 - interior;
      const w = atlas.width / zoom, h = atlas.height / 2 / zoom;
      ctx.drawImage(atlas, (atlas.width - w)/2, (atlas.height/2 - h)/2, w, h, 0, 0, width, height);
      ctx.globalAlpha = 1;
    }
    if (interior <= 0) return;
    const reveal = ease((t - 8.3) / 4.9) * (1 - ease((t - 15) / 2.4));
    const diskScale = 0.06 + 1.62 * reveal;
    const planetRadius = 0.187 * cx * diskScale;
    const travel = 0.24*t + 1.6*dive - 0.19*Math.max(0, t-11);
    const twist = 0.055*t + 0.45*dive;
    for (const star of stars) {
      const z = 1 - ((star.depth + travel) % 1);
      const distance = (0.024 + star.spread*0.17) * cx / (0.06+z);
      if (distance > 770 || (reveal > 0.02 && distance < planetRadius)) continue;
      const a = star.angle + twist + 0.38*z;
      const dx = Math.cos(a)*distance, dy = Math.sin(a)*distance;
      const light = Math.min(1, (1-z)*(0.28+0.72*glow))*interior;
      ctx.globalAlpha = light;
      ctx.strokeStyle = star.bright ? '#ffffff' : '#cbcbcb';
      const length = (1-reveal)*0.22 + 0.014;
      ctx.lineWidth = z < 0.24 ? 1.7 : 1;
      ctx.beginPath();
      ctx.moveTo(cx+dx, cy+dy);
      ctx.lineTo(cx+dx*(1+length)+0.7, cy+dy*(1+length));
      ctx.stroke();
      if (z < 0.22 && star.spread > 0.85) {
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillRect(cx+dx-2,cy+dy,5,1);
        ctx.fillRect(cx+dx,cy+dy-2,1,5);
      }
    }
    ctx.globalAlpha = Math.min(1, reveal*interior*(0.30 + 0.70*glow));
    if (ctx.globalAlpha > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(atlas,0,atlas.height/2,atlas.width,atlas.height/2,
        cx-width*diskScale/2, cy-height*diskScale/2, width*diskScale, height*diskScale);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }
  return {ready: atlas.decode(), duration: 19, draw};
}

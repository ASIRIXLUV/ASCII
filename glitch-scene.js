function createGlitchScene(canvas) {
  const width = 960, height = 540;
  const ctx = canvas.getContext('2d', {alpha: false});
  const buffer = document.createElement('canvas');
  buffer.width = width;
  buffer.height = height;
  const frame = buffer.getContext('2d', {alpha: false});
  const atlas = new Image();
  atlas.src = './glitch-atlas.png';
  let pointer = null, time = 0, light = 1, loaded = false;
  const stops = [
    [0, -.26, -.05], [1.7, .54, -.22], [3.6, .33, .36],
    [5.4, -.59, .25], [7.2, -.15, -.41], [9.4, .58, .12],
    [11.3, .04, -.08], [13.1, -.26, -.05]
  ];
  function draw(t, brightness) {
    time = t;
    light = brightness;
    if (!loaded) return;
    let i = stops.length - 1;
    while (i > 0 && t < stops[i][0]) i--;
    const [start, x, y] = stops[i], prev = stops[Math.max(0, i - 1)];
    const p = Math.min(1, Math.max(0, (t - start) / .22));
    const k = p * p * (3 - 2 * p);
    const angle = 2 * Math.PI * t / 15;
    const gx = pointer ? pointer.x : prev[1] + (x-prev[1])*k + .025*Math.sin(5*angle);
    const gy = pointer ? pointer.y : prev[2] + (y-prev[2])*k + .025*Math.sin(4*angle);
    frame.drawImage(atlas, 0, 0, width, height, 0, 0, width, height);
    frame.drawImage(atlas, 0, 2*height, 480, 480, Math.round(238 + gx*202), Math.round(22 + gy*108), 480, 480);
    frame.drawImage(atlas, 0, height, width, height, 0, 0, width, height);
    ctx.filter = brightness === 1 ? 'none' : 'brightness(' + brightness + ')';
    ctx.drawImage(buffer, 0, 0);
    // Brief horizontal channel slips at fixed points keep timeline scrubbing repeatable.
    for (const onset of [2.4, 5.45, 8.82, 12.31]) {
      const dt = t - onset;
      if (dt < 0 || dt >= .22) continue;
      const tick = Math.floor(dt * 40);
      for (let band = 0; band < 5; band++) {
        const top = 36 + (Math.round(onset*100) + band*109 + tick*31) % 457;
        const h = 3 + (band*11 + tick*3) % 16;
        const offset = (band % 2 ? -1 : 1) * (5 + (band*4 + tick*3) % 23);
        ctx.drawImage(buffer, 0, top, width, h, offset, top, width, h);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = band % 2 ? 'rgba(0,190,182,.18)' : 'rgba(204,0,45,.21)';
        ctx.fillRect(0, top, width, h);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.filter = 'none';
  }
  function move(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width/width, rect.height/height);
    if (!scale) return;
    const x = (event.clientX - rect.left - rect.width/2) / (width*scale/2);
    const y = (event.clientY - rect.top - rect.height/2) / (height*scale/2);
    pointer = Math.abs(x) <= 1 && Math.abs(y) <= 1 ? {x, y} : null;
    draw(time, light);
  }
  function reset() { pointer = null; draw(time, light); }
  canvas.addEventListener('pointerdown', move);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', reset);
  canvas.addEventListener('pointercancel', reset);
  return {
    duration: 15, ready: atlas.decode().then(() => { loaded = true; }), draw,
    dispose() {
      canvas.removeEventListener('pointerdown', move);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('pointercancel', reset);
    }
  };
}

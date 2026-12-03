function createLakesideScene(canvas) {
  const ctx = canvas.getContext('2d', {alpha: false});
  const film = document.createElement('video');
  film.muted = true;
  film.playsInline = true;
  film.loop = true;
  film.preload = 'auto';
  let brightness = 1;

  function draw() {
    if (film.readyState < 2) return;
    ctx.filter = brightness === 1 ? 'none' : 'brightness(' + brightness + ')';
    ctx.drawImage(film, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';
  }
  film.addEventListener('seeked', draw);
  const ready = new Promise((resolve, reject) => {
    film.addEventListener('loadeddata', resolve, {once: true});
    film.addEventListener('error', () => reject(new Error('Ошибка чтения видео')), {once: true});
  });
  film.src = './lakeside.mp4?v=2';
  return {
    ready,
    get duration() { return film.duration; },
    get time() { return film.currentTime; },
    play(t, speed) {
      if (Math.abs(film.currentTime - t) > 0.02) film.currentTime = t;
      film.playbackRate = speed;
      return film.play();
    },
    setSpeed(speed) { film.playbackRate = speed; },
    pause() { film.pause(); },
    seek(t) { film.currentTime = t; },
    draw(t, light) { brightness = light; draw(); },
    dispose() {
      film.pause();
      film.removeEventListener('seeked', draw);
      film.removeAttribute('src');
      film.load();
    }
  };
}

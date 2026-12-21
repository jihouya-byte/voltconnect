// The window outlines use coordinates from the 1440 × 900 Blender render.
const windows = 'M290 419 570 470 570 640 290 592Z M594 256 899 307 899 459 594 404Z';

function paintLights(canvas, day, night, inside, outside) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(outside ? day : night, 0, 0, canvas.width, canvas.height);
  if (inside === outside) return;
  ctx.save();
  ctx.scale(canvas.width / 1440, canvas.height / 900);
  ctx.clip(new Path2D(windows));
  ctx.drawImage(inside ? day : night, 0, 0, 1440, 900);
  ctx.restore();
}

export function createScene(model, offUrl) {
  const photo = model.querySelector('img');
  const lights = model.querySelector('.house-lights');
  const canvas = model.querySelector('.house-view');
  const night = new Image();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = model.closest('figure');
  let renderer, loading, drag, frame, destroyed = false;
  let source = photo;
  let yaw = 0, pitch = 0, targetX = 0, targetY = 0, baseX = 0;
  let revision = 0;
  let inside = true, outside = true;

  // Keep the 8:5 drawing buffer proportional when the viewport changes.
  function resize() {
    const width = Math.min(1440, Math.ceil(model.clientWidth * devicePixelRatio / 8) * 8);
    if (!width || canvas.width === width) return;
    for (const layer of [lights, canvas]) {
      layer.width = width;
      layer.height = width * .625;
    }
    if (source === lights) paintLights(lights, photo, night, inside, outside);
    renderer?.invalidate();
    draw();
  }

  function draw() {
    const active = Boolean(renderer && (yaw || pitch));
    canvas.hidden = !active;
    lights.hidden = active || source !== lights;
    photo.style.opacity = active || source !== photo ? '0' : '';
    if (active) renderer.draw(source, yaw, pitch);
    model.style.transform = renderer || (!yaw && !pitch) ? '' :
      `perspective(1000px) rotateY(${yaw}rad) rotateX(${-pitch}rad)`;
  }

  function tick() {
    frame = 0;
    const ease = (value, target) => reduced.matches || Math.abs(target - value) < .001
      ? target : value + (target - value) * .18;
    yaw = ease(yaw, targetX);
    pitch = ease(pitch, targetY);
    draw();
    if (yaw !== targetX || pitch !== targetY) frame = requestAnimationFrame(tick);
  }

  function aim(x, y = 0) {
    targetX = x;
    targetY = y;
    if (!loading && (x || y)) {
      loading = Promise.all([import('./renderer.js'), photo.decode()])
        .then(([module]) => !destroyed && module.makeView(canvas))
        .then(view => {
          if (destroyed) return view?.dispose();
          renderer = view;
          draw();
        }).catch(() => { /* Keep the CSS perspective fallback. */ });
    }
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function onLost() {
    renderer = null;
    draw();
  }

  function onDown(e) {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { start: e.clientX, angle: baseX };
    model.setPointerCapture(e.pointerId);
  }
  const clamp = x => Math.max(-.105, Math.min(.105, x));
  function onMove(e) {
    if (!e.isPrimary) return;
    if (drag) {
      baseX = clamp(drag.angle + (e.clientX - drag.start) * .45 / model.clientWidth);
      aim(baseX);
    } else if (e.pointerType === 'mouse' && !reduced.matches) {
      const rect = model.getBoundingClientRect();
      aim(clamp(baseX + ((e.clientX - rect.x) / rect.width - .5) * .094),
        (.5 - (e.clientY - rect.y) / rect.height) * .066);
    }
  }
  function onEnd() {
    drag = null;
    if (loading) aim(baseX);
  }

  const events = new AbortController();
  const options = {signal: events.signal};
  model.addEventListener('pointerdown', onDown, options);
  model.addEventListener('pointermove', onMove, options);
  model.addEventListener('lostpointercapture', onEnd, options);
  model.addEventListener('pointerleave', onEnd, options);
  canvas.addEventListener('webglcontextlost', onLost, options);
  reduced.addEventListener('change', onEnd, options);
  const observer = new IntersectionObserver(([entry]) => {
    figure.classList.toggle('in-view', entry.isIntersecting);
  });
  observer.observe(figure);
  const sizes = new ResizeObserver(resize);
  sizes.observe(model);

  return {
    turn(direction) {
      baseX = direction ? clamp(baseX + direction * .0525) : 0;
      aim(baseX);
    },
    async lights(indoor, outdoor) {
      const change = ++revision;
      if (indoor && outdoor) {
        if (source === photo) return;
        source = photo;
      } else {
        if (!night.src) night.src = offUrl;
        try {
          await Promise.all([night.decode(), photo.decode()]);
        } catch {
          // A temporary network error shouldn't leave switches out of sync.
          if (destroyed || change !== revision) return;
          night.removeAttribute('src');
          return false;
        }
        if (destroyed || change !== revision) return;
        paintLights(lights, photo, night, indoor, outdoor);
        source = lights;
      }
      inside = indoor;
      outside = outdoor;
      renderer?.invalidate();
      draw();
    },
    destroy() {
      destroyed = true;
      observer.disconnect();
      sizes.disconnect();
      events.abort();
      cancelAnimationFrame(frame);
      renderer?.dispose();
    },
  };
}

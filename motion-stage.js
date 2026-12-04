export function comparisonRatio(value) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0.5;
}

export function motionAllowed({ requested, reducedMotion, visible, activeLayers, comparison }) {
  return Boolean(requested && !reducedMotion && visible && activeLayers && comparison < 1);
}

/**
 * Draw a fixed base into both halves and composite named layers only on the live side.
 * All drawing callbacks use source-art coordinates, independent of viewport and DPR.
 */
export function createMotionStage(canvas, {
  width, height, drawBase, layers,
  maxFrameRate,
  motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
}) {
  const context = canvas.getContext('2d', { alpha: false });
  const base = document.createElement('canvas');
  const live = document.createElement('canvas');
  const state = { requested: true, visible: true, comparison: 0.45 };
  const enabled = new Set(Object.keys(layers));
  let reducedMotion = motionPreference.matches;
  let frame = 0;
  let previous = null;
  const frameInterval = Number.isFinite(maxFrameRate) && maxFrameRate > 0
    ? 1000 / maxFrameRate : 0;
  let nextPaint = null;
  let elapsed = 0;
  let pixelWidth = 0;
  let pixelHeight = 0;

  const canPlay = () => motionAllowed({
    ...state, reducedMotion, activeLayers: enabled.size,
    visible: state.visible && !document.hidden
  });

  function paint() {
    if (!pixelWidth) return;
    context.drawImage(base, 0, 0);
    const split = Math.round(state.comparison * pixelWidth);
    if (split === pixelWidth || reducedMotion || !enabled.size) return;
    const ctx = live.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    for (const [key, draw] of Object.entries(layers)) {
      if (!enabled.has(key)) continue;
      ctx.save();
      draw(ctx, elapsed);
      ctx.restore();
    }
    context.drawImage(live, split, 0, pixelWidth - split, pixelHeight,
      split, 0, pixelWidth - split, pixelHeight);
  }

  function tick(now) {
    frame = 0;
    if (!canPlay()) return;
    if (previous === null) {
      previous = now;
      nextPaint = now + frameInterval;
    } else if (now + 0.5 >= nextPaint) {
      elapsed += Math.min(now - previous, 64) / 1000;
      previous = now;
      nextPaint = now - nextPaint >= frameInterval
        ? now + frameInterval : nextPaint + frameInterval;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
    nextPaint = null;
    paint();
    if (canPlay()) frame = requestAnimationFrame(tick);
  }

  function onMotionPreference(event) {
    reducedMotion = event.matches;
    sync();
  }

  function resize() {
    const { width: cssWidth, height: cssHeight } = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextWidth = Math.max(1, Math.round(cssWidth * dpr));
    const nextHeight = Math.max(1, Math.round(cssHeight * dpr));
    if (nextWidth === pixelWidth && nextHeight === pixelHeight) return;
    base.width = live.width = canvas.width = pixelWidth = nextWidth;
    base.height = live.height = canvas.height = pixelHeight = nextHeight;
    const ctx = base.getContext('2d', { alpha: false });
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    drawBase(ctx);
    sync();
  }

  const resizing = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => {
    state.visible = entry.isIntersecting;
    sync();
  });
  resizing.observe(canvas);
  intersection.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  motionPreference.addEventListener('change', onMotionPreference);
  resize();

  return {
    setComparison(value) { state.comparison = comparisonRatio(value); sync(); },
    setPlaying(value) { state.requested = Boolean(value); sync(); },
    setLayer(key, value) {
      if (!Object.hasOwn(layers, key)) return false;
      if (value) enabled.add(key);
      else enabled.delete(key);
      sync();
      return true;
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizing.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motionPreference.removeEventListener('change', onMotionPreference);
    }
  };
}

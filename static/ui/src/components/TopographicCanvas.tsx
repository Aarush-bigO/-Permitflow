import React, { useEffect, useRef } from 'react';

interface PulseRing {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  elevation: number;
}

interface TextBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function createHash(seed: number): (ix: number, iy: number) => number {
  return (ix: number, iy: number) => {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function makeValueNoise(seed: number): (x: number, y: number) => number {
  const hash = createHash(seed);
  return (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = fade(x - ix);
    const fy = fade(y - iy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  };
}

function traceContours(
  ctx: CanvasRenderingContext2D,
  field: Float32Array,
  cols: number,
  rows: number,
  cellSize: number,
  threshold: number,
) {
  ctx.beginPath();
  for (let r = 0; r < rows - 1; r += 1) {
    const rowOff = r * cols;
    const nextOff = (r + 1) * cols;
    const y0 = r * cellSize;
    const y1 = (r + 1) * cellSize;

    for (let c = 0; c < cols - 1; c += 1) {
      const v0 = field[rowOff + c];
      const v1 = field[rowOff + c + 1];
      const v2 = field[nextOff + c + 1];
      const v3 = field[nextOff + c];

      const b0 = v0 >= threshold ? 1 : 0;
      const b1 = v1 >= threshold ? 1 : 0;
      const b2 = v2 >= threshold ? 1 : 0;
      const b3 = v3 >= threshold ? 1 : 0;
      const code = b0 | (b1 << 1) | (b2 << 2) | (b3 << 3);

      if (code === 0 || code === 15) continue;

      const x0 = c * cellSize;
      const x1 = (c + 1) * cellSize;

      const tTop = Math.abs(v1 - v0) > 1e-6 ? (threshold - v0) / (v1 - v0) : 0.5;
      const tRight = Math.abs(v2 - v1) > 1e-6 ? (threshold - v1) / (v2 - v1) : 0.5;
      const tBottom = Math.abs(v2 - v3) > 1e-6 ? (threshold - v3) / (v2 - v3) : 0.5;
      const tLeft = Math.abs(v3 - v0) > 1e-6 ? (threshold - v0) / (v3 - v0) : 0.5;

      const top: [number, number] = [lerp(x0, x1, tTop), y0];
      const right: [number, number] = [x1, lerp(y0, y1, tRight)];
      const bottom: [number, number] = [lerp(x0, x1, tBottom), y1];
      const left: [number, number] = [x0, lerp(y0, y1, tLeft)];

      const seg = (pA: [number, number], pB: [number, number]) => {
        ctx.moveTo(pA[0], pA[1]);
        ctx.lineTo(pB[0], pB[1]);
      };

      switch (code) {
        case 1:
        case 14:
          seg(left, top);
          break;
        case 2:
        case 13:
          seg(top, right);
          break;
        case 3:
        case 12:
          seg(left, right);
          break;
        case 4:
        case 11:
          seg(right, bottom);
          break;
        case 5:
          seg(left, top);
          seg(right, bottom);
          break;
        case 6:
        case 9:
          seg(top, bottom);
          break;
        case 7:
        case 8:
          seg(left, bottom);
          break;
        case 10:
          seg(top, right);
          seg(left, bottom);
          break;
        default:
          break;
      }
    }
  }
  ctx.stroke();
}

export const TopographicCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const noiseA = makeValueNoise(602);
    const noiseB = makeValueNoise(1232);
    const noiseDetail = makeValueNoise(25434);

    const CELL = 14;
    const OVERSCAN = 180;
    const STEP_BASE = 0.085;
    const STEP_DETAIL = 0.0425;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const baseOffscreen = document.createElement('canvas');
    const detailOffscreen = document.createElement('canvas');
    const baseCtx = baseOffscreen.getContext('2d');
    const detailCtx = detailOffscreen.getContext('2d');

    let cols = 0;
    let rows = 0;
    let fieldData = new Float32Array(0);
    let cachedMinVal = 0;
    let cachedMaxVal = 1;
    let cachedCacheW = 0;
    let cachedCacheH = 0;
    let detailBuilt = false;
    let detailIdleHandle: number | null = null;
    let labelAnchors: Array<{ x: number; y: number; text: string }> = [];

    const pointer = {
      x: vw * 0.5,
      y: vh * 0.35,
      targetX: vw * 0.5,
      targetY: vh * 0.35,
      alpha: 0,
      targetAlpha: 0,
      inside: false,
      elevation: 600,
    };

    let panPhase = 0;
    let lastTs = 0;
    let rafId: number | null = null;
    let textCollectRafId: number | null = null;
    let textBoxes: TextBox[] = [];
    let isSkippedByVisibility = false;
    const rings: PulseRing[] = [];
    let cachedThemeHsl = {
      line: '36 20% 49%',
      detail: '35 25% 35%',
      light: '209 71% 61%',
      accent: '13 84% 69%',
    };

    const sampleElevation = (wx: number, wy: number) => {
      const nx = wx / 430;
      const ny = wy / 430;
      const macro =
        0.58 * noiseA(nx, ny) +
        0.27 * noiseB(nx * 2.25 + 11.4, ny * 2.25 - 6.8) +
        0.00055 * wy;
      const fine =
        0.095 * noiseDetail(nx * 5.6 + 3.1, ny * 5.6 + 8.4) +
        0.04 * noiseDetail(nx * 11.2, ny * 11.2);
      return macro + fine;
    };

    const readThemeHsl = () => {
      const cs = getComputedStyle(document.documentElement);
      cachedThemeHsl = {
        line: cs.getPropertyValue('--topo-line').trim() || '36 20% 49%',
        detail: cs.getPropertyValue('--topo-detail').trim() || '35 25% 35%',
        light: cs.getPropertyValue('--topo-light').trim() || '209 71% 61%',
        accent: cs.getPropertyValue('--topo-mark').trim() || '13 84% 69%',
      };
      return cachedThemeHsl;
    };

    const collectTextBoxes = () => {
      const nodes = document.querySelectorAll('h1, h2, h3, .cb-hero-lead, .cb-card');
      const nextBoxes: TextBox[] = [];
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.bottom > -40 && rect.top < vh + 40) {
          nextBoxes.push({
            left: rect.left - 8,
            top: rect.top - 6,
            right: rect.right + 8,
            bottom: rect.bottom + 6,
          });
        }
      });
      textBoxes = nextBoxes;
    };

    // Coalesce scroll & DOM mutation measurements into a single rAF to prevent layout thrashing
    const scheduleCollectTextBoxes = () => {
      if (textCollectRafId !== null || document.hidden || isSkippedByVisibility) return;
      textCollectRafId = window.requestAnimationFrame(() => {
        textCollectRafId = null;
        collectTextBoxes();
      });
    };

    const rebuildLayerCaches = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(vw * dpr));
      canvas.height = Math.max(1, Math.floor(vh * dpr));

      const cacheW = vw + OVERSCAN * 2;
      const cacheH = vh + OVERSCAN * 2;
      baseOffscreen.width = Math.max(1, Math.floor(cacheW * dpr));
      baseOffscreen.height = Math.max(1, Math.floor(cacheH * dpr));
      detailOffscreen.width = baseOffscreen.width;
      detailOffscreen.height = baseOffscreen.height;

      cols = Math.ceil(cacheW / CELL) + 1;
      rows = Math.ceil(cacheH / CELL) + 1;
      fieldData = new Float32Array(cols * rows);

      let minVal = Infinity;
      let maxVal = -Infinity;
      for (let r = 0; r < rows; r += 1) {
        const wy = r * CELL - OVERSCAN;
        for (let c = 0; c < cols; c += 1) {
          const wx = c * CELL - OVERSCAN;
          const v = sampleElevation(wx, wy);
          fieldData[r * cols + c] = v;
          if (v < minVal) minVal = v;
          if (v > maxVal) maxVal = v;
        }
      }

      cachedMinVal = minVal;
      cachedMaxVal = maxVal;
      cachedCacheW = cacheW;
      cachedCacheH = cacheH;
      detailBuilt = false;

      const palette = readThemeHsl();
      labelAnchors = [];

      if (baseCtx) {
        baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        baseCtx.clearRect(0, 0, cacheW, cacheH);
        const start = Math.floor(minVal / STEP_BASE) * STEP_BASE;
        for (let th = start, idx = 0; th <= maxVal; th += STEP_BASE, idx += 1) {
          const isMajor = idx % 2 === 0;
          baseCtx.strokeStyle = isMajor
            ? `hsl(${palette.line} / 0.28)`
            : `hsl(${palette.line} / 0.16)`;
          baseCtx.lineWidth = isMajor ? 1.15 : 0.85;
          traceContours(baseCtx, fieldData, cols, rows, CELL, th);

          if (isMajor && labelAnchors.length < 7) {
            const spotCol = Math.floor(((idx * 37) % Math.max(8, cols - 12)) + 6);
            const spotRow = Math.floor(((idx * 23) % Math.max(8, rows - 12)) + 6);
            labelAnchors.push({
              x: spotCol * CELL,
              y: spotRow * CELL,
              text: `${588 + idx * 6}`,
            });
          }
        }
      }

      collectTextBoxes();
    };

    // Defer high-density hover spotlight contour extraction until idle or first hover
    const ensureDetailLayer = () => {
      if (detailBuilt || !detailCtx || fieldData.length === 0) return;
      detailBuilt = true;
      const palette = cachedThemeHsl;
      detailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      detailCtx.clearRect(0, 0, cachedCacheW, cachedCacheH);
      const start = Math.floor(cachedMinVal / STEP_DETAIL) * STEP_DETAIL;
      for (let th = start, idx = 0; th <= cachedMaxVal; th += STEP_DETAIL, idx += 1) {
        const isIndex = idx % 4 === 0;
        detailCtx.strokeStyle = isIndex
          ? `hsl(${palette.detail} / 0.44)`
          : `hsl(${palette.line} / 0.30)`;
        detailCtx.lineWidth = isIndex ? 1.25 : 0.9;
        traceContours(detailCtx, fieldData, cols, rows, CELL, th);
      }
    };

    const drawFrame = (ts: number) => {
      rafId = null;
      if (document.hidden || isSkippedByVisibility) return;

      const dt = lastTs ? Math.min(80, ts - lastTs) : 16;
      const isInteractive =
        pointer.alpha > 0.015 || pointer.targetAlpha > 0 || rings.length > 0;
      const reduce = reduceMotionQuery.matches;

      // Throttle resting ambient drift to ~24fps to save battery, snapping to 60fps on interaction
      if (!reduce && !isInteractive && lastTs !== 0 && ts - lastTs < 42) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }
      lastTs = ts;

      if (!reduce) {
        panPhase += dt * 0.00028;
      }

      // Smooth cursor interpolation on pointer spotlight lens
      const followRate = Math.min(1, dt * 0.016);
      pointer.x = lerp(pointer.x, pointer.targetX, followRate);
      pointer.y = lerp(pointer.y, pointer.targetY, followRate);
      pointer.alpha = lerp(pointer.alpha, pointer.targetAlpha, Math.min(1, dt * 0.011));

      const panX = reduce ? 0 : Math.sin(panPhase) * 28 + (pointer.x - vw * 0.5) * -0.024 * pointer.alpha;
      const panY = reduce ? 0 : Math.cos(panPhase * 0.72) * 20 + (pointer.y - vh * 0.5) * -0.024 * pointer.alpha;
      const offsetX = -OVERSCAN + panX;
      const offsetY = -OVERSCAN + panY;
      const cacheW = vw + OVERSCAN * 2;
      const cacheH = vh + OVERSCAN * 2;

      const palette = cachedThemeHsl;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // 1. Resting topographic isoline layer
      ctx.save();
      ctx.drawImage(baseOffscreen, offsetX, offsetY, cacheW, cacheH);

      // Attenuate lines subtly behind headings & floating card interiors
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.globalCompositeOperation = 'destination-out';
      for (const box of textBoxes) {
        ctx.fillRect(box.left, box.top, box.right - box.left, box.bottom - box.top);
      }
      ctx.restore();

      // Faint index contour labels on base map
      ctx.save();
      ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = `hsl(${palette.line} / 0.34)`;
      for (const anchor of labelAnchors) {
        const lx = anchor.x + offsetX;
        const ly = anchor.y + offsetY;
        if (lx > 40 && lx < vw - 60 && ly > 40 && ly < vh - 40) {
          ctx.fillText(anchor.text, lx, ly);
        }
      }
      ctx.restore();

      // 2. Hover Spotlight Lens — blueprint radial wash + magnified fine detail contours + cursor spot elevation
      if (pointer.alpha > 0.015) {
        const radius = 210;
        ctx.save();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
        ctx.clip();

        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          8,
          pointer.x,
          pointer.y,
          radius,
        );
        glow.addColorStop(0, `hsl(${palette.light} / ${0.15 * pointer.alpha})`);
        glow.addColorStop(0.55, `hsl(${palette.light} / ${0.06 * pointer.alpha})`);
        glow.addColorStop(1, `hsl(${palette.light} / 0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(pointer.x - radius, pointer.y - radius, radius * 2, radius * 2);

        ensureDetailLayer();
        ctx.globalAlpha = pointer.alpha;
        ctx.drawImage(detailOffscreen, offsetX - panX * 0.35, offsetY - panY * 0.35, cacheW, cacheH);
        ctx.restore();

        // Live spot elevation reticle near cursor
        ctx.save();
        ctx.globalAlpha = pointer.alpha * 0.72;
        ctx.strokeStyle = `hsl(${palette.detail} / 0.55)`;
        ctx.fillStyle = `hsl(${palette.detail} / 0.75)`;
        ctx.lineWidth = 1;
        const rx = pointer.x + 18;
        const ry = pointer.y + 18;
        ctx.beginPath();
        ctx.moveTo(rx - 3, ry - 3);
        ctx.lineTo(rx + 3, ry + 3);
        ctx.moveTo(rx + 3, ry - 3);
        ctx.lineTo(rx - 3, ry + 3);
        ctx.stroke();
        ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`${pointer.elevation}`, rx + 7, ry + 3.5);
        ctx.restore();
      }

      // 3. Expanding Survey Rings + USGS Elevation Benchmarks (× 595, × 602, × 603)
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const ring = rings[i];
        ring.age += dt;
        const progress = Math.min(1, ring.age / ring.maxAge);
        const opacity = 1 - progress;
        const rRadius = 10 + progress * 150;

        ctx.save();
        ctx.strokeStyle = `hsl(${palette.accent} / ${0.52 * opacity})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, rRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Benchmark marker cross + elevation number
        ctx.fillStyle = `hsl(${palette.detail} / ${0.85 * opacity})`;
        ctx.font = 'italic 600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`× ${ring.elevation}`, ring.x + 10, ring.y - 8 - progress * 10);
        ctx.restore();

        if (ring.age >= ring.maxAge) {
          rings.splice(i, 1);
        }
      }

      const needsContinuousAnim =
        !reduce && (pointer.alpha > 0.015 || pointer.targetAlpha > 0 || rings.length > 0);
      if (needsContinuousAnim || !reduce) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const scheduleFrame = () => {
      if (rafId === null && !document.hidden && !isSkippedByVisibility) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (ev: PointerEvent) => {
      if (reduceMotionQuery.matches) return;
      pointer.targetX = ev.clientX;
      pointer.targetY = ev.clientY;
      pointer.targetAlpha = 1;
      if (!pointer.inside) {
        pointer.x = ev.clientX;
        pointer.y = ev.clientY;
        pointer.inside = true;
      }
      const elev = Math.round(585 + sampleElevation(ev.clientX, ev.clientY) * 28);
      pointer.elevation = elev;
      scheduleFrame();
    };

    const handlePointerLeave = () => {
      pointer.targetAlpha = 0;
      pointer.inside = false;
    };

    const spawnRing = (x: number, y: number) => {
      if (reduceMotionQuery.matches) return;
      const elevation = Math.round(585 + sampleElevation(x, y) * 28);
      rings.push({ x, y, age: 0, maxAge: 1700, elevation });
      if (rings.length > 5) rings.shift();
      scheduleFrame();
    };

    const handlePointerDown = (ev: PointerEvent) => {
      spawnRing(ev.clientX, ev.clientY);
    };

    const handlePulseEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ x?: number; y?: number }>).detail;
      spawnRing(detail?.x ?? vw * 0.5, detail?.y ?? vh * 0.3);
    };

    let resizeTimer: number | null = null;
    const handleResizeOrScroll = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        collectTextBoxes();
        if (Math.abs(window.innerWidth - vw) > 4 || Math.abs(window.innerHeight - vh) > 4) {
          rebuildLayerCaches();
        }
        scheduleFrame();
      }, 60);
    };

    const handleVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden) {
        lastTs = 0;
        scheduleFrame();
      }
    };

    const handleContentVis = (ev: Event) => {
      const ce = ev as Event & { skipped?: boolean };
      isSkippedByVisibility = Boolean(ce.skipped);
      if (isSkippedByVisibility && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!isSkippedByVisibility) {
        lastTs = 0;
        scheduleFrame();
      }
    };

    const mutationObserver = new MutationObserver(() => scheduleCollectTextBoxes());
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    rebuildLayerCaches();
    scheduleFrame();

    if (typeof window.requestIdleCallback === 'function') {
      detailIdleHandle = window.requestIdleCallback(() => {
        detailIdleHandle = null;
        ensureDetailLayer();
      }, { timeout: 1200 });
    } else {
      detailIdleHandle = window.setTimeout(() => {
        detailIdleHandle = null;
        ensureDetailLayer();
      }, 400);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('permitflow:topo-pulse', handlePulseEvent);
    window.addEventListener('resize', handleResizeOrScroll, { passive: true });
    window.addEventListener('scroll', scheduleCollectTextBoxes, { passive: true, capture: true });
    document.addEventListener('visibilitychange', handleVisibility);
    canvas.addEventListener('contentvisibilityautostatechange', handleContentVis);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (textCollectRafId !== null) window.cancelAnimationFrame(textCollectRafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      if (detailIdleHandle !== null) {
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(detailIdleHandle);
        } else {
          window.clearTimeout(detailIdleHandle);
        }
      }
      mutationObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('permitflow:topo-pulse', handlePulseEvent);
      window.removeEventListener('resize', handleResizeOrScroll);
      window.removeEventListener('scroll', scheduleCollectTextBoxes, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('contentvisibilityautostatechange', handleContentVis);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="cb-topo-canvas" />;
};

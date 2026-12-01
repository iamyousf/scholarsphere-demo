import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10, geoInterpolate } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { usePrefersReducedMotion } from '../../hooks/useMedia';
import AtlasCallout from './AtlasCallout';

// ---- Static geometry (parsed once per session) -------------------------
const ALL = feature(world, world.objects.countries);
const LAND = {
  type: 'FeatureCollection',
  features: ALL.features.filter((f) => f.properties.name !== 'Antarctica'),
};
const BORDERS = mesh(world, world.objects.countries, (a, b) => a !== b);
const GRATICULE = geoGraticule10();
const BY_NAME = new Map(LAND.features.map((f) => [f.properties.name, f]));

const FPS = { hero: 30, calm: 12 };
const HIT_RADIUS = 22;

function readPalette(el) {
  const cs = getComputedStyle(el);
  const v = (n) => cs.getPropertyValue(`--m-${n}`).trim().split(/\s+/).join(',');
  return {
    bg: v('bg'), panel: v('panel'), raised: v('raised'), line: v('line'),
    strong: v('line-strong'), ink: v('ink'), teal: v('teal'), gold: v('gold'), coral: v('coral'),
  };
}
const rgba = (c, a) => `rgba(${c},${a})`;

/**
 * Meridian world atlas: flat 2.5D canvas map (DESIGN.md §5.1).
 * mode: 'hero' | 'calm' | 'static'. Reduced motion always renders static.
 */
export default function AtlasMap({ data, mode = 'hero', interactive = true, active = null, onDismiss, className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const staticRef = useRef(null);
  const sceneRef = useRef(null);
  const hoverRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hovered, setHovered] = useState(null);
  const [themeTick, setThemeTick] = useState(0);
  const [positions, setPositions] = useState({});
  const reduced = usePrefersReducedMotion();

  const small = size.w > 0 && size.w < 640;
  const effectiveMode = reduced ? 'static' : mode;
  const focus = hovered || active;

  // Resize tracking
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((s) => (Math.abs(s.w - width) < 1 && Math.abs(s.h - height) < 1 ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-read the palette when the theme attribute changes anywhere up the tree.
  useEffect(() => {
    const mo = new MutationObserver(() => setThemeTick((t) => t + 1));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  // Build projection, static layer and projected scene whenever size/data/theme change.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !size.w || !size.h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    const { w, h } = size;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const pad = small ? 8 : 24;
    const projection = geoNaturalEarth1().fitExtent([[pad, pad], [w - pad, h - pad]], LAND);
    const path = geoPath(projection);
    const palette = readPalette(canvas);

    // Static layer: graticule, lifted land, borders.
    const off = staticRef.current || document.createElement('canvas');
    staticRef.current = off;
    off.width = canvas.width;
    off.height = canvas.height;
    const sctx = off.getContext('2d');
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, w, h);
    const p2 = geoPath(projection, sctx);

    sctx.beginPath();
    p2(GRATICULE);
    sctx.strokeStyle = rgba(palette.line, 0.55);
    sctx.lineWidth = 0.5;
    sctx.stroke();

    sctx.save();
    sctx.translate(0, small ? 1.5 : 3);
    sctx.beginPath();
    p2(LAND);
    sctx.fillStyle = 'rgba(0,0,0,0.45)';
    sctx.fill();
    sctx.restore();

    sctx.beginPath();
    p2(LAND);
    sctx.fillStyle = rgba(palette.raised, 1);
    sctx.fill();

    sctx.beginPath();
    p2(BORDERS);
    sctx.strokeStyle = rgba(palette.strong, 0.7);
    sctx.lineWidth = 0.5;
    sctx.stroke();

    // Projected markers + arcs.
    const countries = (data?.countries || []).map((c) => {
      const [x, y] = projection(c.at);
      const f = BY_NAME.get(c.geo);
      return { ...c, x, y, shape: f ? new Path2D(path(f)) : null };
    });
    const maxW = Math.max(1, ...(data?.arcs || []).map((a) => a.weight));
    const arcList = (data?.arcs || []).slice(0, small ? 6 : 24).map((a, i) => {
      const interp = geoInterpolate(a.from, a.to);
      const [x0, y0] = projection(a.from);
      const [x1, y1] = projection(a.to);
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const lift = Math.min(small ? 36 : 70, dist * 0.22);
      const N = 64;
      const pts = Array.from({ length: N + 1 }, (_, k) => {
        const t = k / N;
        const [x, y] = projection(interp(t));
        return [x, y - Math.sin(Math.PI * t) * lift];
      });
      return { ...a, pts, norm: a.weight / maxW, seed: i };
    });
    const [hx, hy] = data?.arcs?.length ? projection(data.arcs[0].from) : [null, null];

    sceneRef.current = { dpr, w, h, palette, countries, arcs: arcList, hub: hx != null ? { x: hx, y: hy } : null };
    setPositions(Object.fromEntries(countries.map((c) => [c.name, { x: c.x, y: c.y }])));
  }, [size, data, small, themeTick]);

  // Frame renderer
  const draw = useCallback(
    (time) => {
      const canvas = canvasRef.current;
      const scene = sceneRef.current;
      if (!canvas || !scene || !staticRef.current) return;
      const ctx = canvas.getContext('2d');
      const { dpr, w, h, palette: P, countries, arcs, hub } = scene;
      const m = effectiveMode;
      const t = m === 'static' ? 0 : time;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(staticRef.current, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Focused country highlight
      const focusName = hoverRef.current;
      const fc = focusName && countries.find((c) => c.name === focusName);
      if (fc?.shape) {
        ctx.fillStyle = rgba(P.teal, 0.12);
        ctx.fill(fc.shape);
        ctx.strokeStyle = rgba(P.teal, 0.55);
        ctx.lineWidth = 0.8;
        ctx.stroke(fc.shape);
      }

      // Arcs
      ctx.lineCap = 'round';
      for (const a of arcs) {
        const isFocus = focusName === a.name;
        ctx.beginPath();
        a.pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        if (m === 'calm') {
          ctx.setLineDash([3, 7]);
          ctx.lineDashOffset = -t * 0.006;
          ctx.strokeStyle = rgba(P.teal, 0.28 + 0.25 * a.norm);
        } else {
          ctx.setLineDash([]);
          ctx.strokeStyle = rgba(P.teal, isFocus ? 0.9 : 0.22 + 0.4 * a.norm);
        }
        ctx.lineWidth = 0.7 + 1.3 * a.norm + (isFocus ? 0.6 : 0);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Comets travelling along arcs (hero only, not on phones)
      if (m === 'hero' && !small) {
        for (const a of arcs) {
          const period = 4200 + a.seed * 410;
          const p = ((t / period) + a.seed * 0.173) % 1;
          const N = a.pts.length - 1;
          for (let k = 0; k < 12; k++) {
            const q = p - k * 0.011;
            if (q < 0) break;
            const [x, y] = a.pts[Math.min(N, Math.round(q * N))];
            const fade = 1 - k / 12;
            ctx.beginPath();
            ctx.arc(x, y, 0.6 + 1.6 * fade, 0, Math.PI * 2);
            ctx.fillStyle = rgba(k === 0 ? P.ink : P.teal, 0.85 * fade);
            ctx.fill();
          }
        }
      }

      // Hub
      if (hub) {
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(P.ink, 0.95);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, 7, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(P.ink, 0.35);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Country markers
      countries.forEach((c, i) => {
        const live = c.open + c.closingSoon > 0;
        const color = c.closingSoon > 0 ? P.coral : P.gold;
        const isFocus = focusName === c.name;
        if (live) {
          if (m === 'hero') {
            const ph = ((t / 2800) + i * 0.137) % 1;
            ctx.beginPath();
            ctx.arc(c.x, c.y, 3 + ph * 15, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(color, (1 - ph) * 0.65);
            ctx.lineWidth = 1.2;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(color, m === 'calm' ? 0.25 : 0.35);
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(c.x, c.y, isFocus ? 4.2 : 3.2, 0, Math.PI * 2);
          ctx.fillStyle = rgba(color, 1);
          ctx.fill();
        } else if (c.upcoming > 0) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 3.2, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(P.gold, 0.9);
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        if (c.mentors > 0) {
          if (live || c.upcoming > 0) {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 5.6, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(P.teal, 0.8);
            ctx.lineWidth = 1;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 2.4, 0, Math.PI * 2);
            ctx.fillStyle = rgba(P.teal, 0.95);
            ctx.fill();
          }
        }
        if (isFocus) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(P.ink, 0.6);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // Scan sweep: a slow light band, once every ~45s (hero, desktop only)
      if (m === 'hero' && !small) {
        const p = ((t - 2500) % 45000) / 5200;
        if (t > 2500 && p >= 0 && p <= 1) {
          const x = -160 + p * (w + 320);
          const g = ctx.createLinearGradient(x - 140, 0, x + 20, 0);
          g.addColorStop(0, rgba(P.teal, 0));
          g.addColorStop(0.85, rgba(P.teal, 0.06));
          g.addColorStop(1, rgba(P.ink, 0.16));
          ctx.fillStyle = g;
          ctx.fillRect(x - 140, 0, 160, h);
        }
      }
    },
    [effectiveMode, small]
  );

  // Animation loop: capped FPS, paused offscreen or when the tab is hidden.
  useEffect(() => {
    hoverRef.current = focus;
    if (effectiveMode === 'static') {
      draw(0);
      return undefined;
    }
    const el = wrapRef.current;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const interval = 1000 / (small ? Math.min(24, FPS[effectiveMode]) : FPS[effectiveMode]);

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!onScreen || document.hidden) return;
      if (now - last < interval) return;
      last = now;
      draw(now);
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
    });
    io.observe(el);
    draw(performance.now());
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [draw, effectiveMode, small, positions, focus]);

  // Subtle pointer parallax in calm mode (desktop, motion allowed)
  useEffect(() => {
    if (effectiveMode !== 'calm' || small) return undefined;
    const el = canvasRef.current;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const dx = (e.clientX / window.innerWidth - 0.5) * -12;
        const dy = (e.clientY / window.innerHeight - 0.5) * -8;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [effectiveMode, small]);

  const hitTest = useCallback((e) => {
    const scene = sceneRef.current;
    if (!scene) return null;
    const r = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    let best = null;
    let bd = HIT_RADIUS;
    for (const c of scene.countries) {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < bd) {
        bd = d;
        best = c.name;
      }
    }
    return best;
  }, []);

  const handlers = interactive
    ? {
        onPointerMove: (e) => {
          if (e.pointerType !== 'mouse' || e.target.closest('[data-callout]')) return;
          const name = hitTest(e);
          if (name !== hovered) setHovered(name);
        },
        onPointerLeave: (e) => e.pointerType === 'mouse' && setHovered(null),
        onPointerDown: (e) => {
          if (e.pointerType === 'mouse' || e.target.closest('[data-callout]')) return;
          setHovered(hitTest(e));
        },
      }
    : {};

  const focusCountry = useMemo(
    () => (focus && data?.countries ? data.countries.find((c) => c.name === focus) : null),
    [focus, data]
  );
  const pos = focus ? positions[focus] : null;

  return (
    <div
      ref={wrapRef}
      className={`absolute inset-0 overflow-hidden ${hovered ? 'cursor-pointer' : ''} ${className}`}
      {...handlers}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full will-change-transform transition-transform duration-500 ease-out"
      />
      {interactive && focusCountry && pos && (
        <AtlasCallout country={focusCountry} x={pos.x} y={pos.y} bounds={size} onClose={() => { setHovered(null); onDismiss?.(); }} />
      )}
    </div>
  );
}

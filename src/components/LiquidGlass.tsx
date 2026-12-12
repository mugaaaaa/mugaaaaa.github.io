'use client';
// =============================================================
// LiquidGlass — single-file React component
// Drop into any React 18+ project. No deps beyond react.
// Browser support: Chromium only (backdrop-filter SVG url()).
// =============================================================

import type {
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from 'react';
import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

// ---------- Bezel profile (measured from macOS Liquid Glass) ----------
// Measured on macOS 27.3 (SwiftUI `.glassEffect(.regular)`) by phase-shift structured light:
// the inward displacement depends only on the true distance to the edge, in points, with a
// fixed shape; its peak scales with the element's size, and on small shapes (half of
// min(W,H) below ~36pt, i.e. most capsules) the shape is also squeezed toward the edge, so
// the refraction stays a band along the rim instead of reaching the centre line. It does
// not depend on the corner radius, and the direction follows the rounded-rect SDF gradient.

/** Inward displacement vs depth from the edge, 1px (= 1pt) steps, normalised to 1 at the edge. */
const BEZEL_SHAPE = [
  1, 0.803, 0.624, 0.497, 0.403, 0.334, 0.278, 0.231, 0.191, 0.155, 0.124, 0.097, 0.074,
  0.054, 0.037, 0.021, 0.009, 0.001, -0.005, -0.01, -0.011, -0.01, -0.01, -0.009, -0.007,
];
type Table = ReadonlyArray<readonly [number, number]>;
/** Peak inward displacement (px) vs half of min(width, height) (px). Flat beyond the last point. */
const BEZEL_AMPLITUDE: Table = [
  [0, 0], [12, 8.8], [16, 12.1], [20, 15.4], [28, 21.5], [36, 28.7], [44, 37.4], [56, 51.2], [95, 52.2],
];
/**
 * Depth squeeze k vs half of min(width, height) (px): the shape is sampled at depth / k.
 * Flat outside the table (0.62 for tiny shapes, 1 from 44px up).
 */
const BEZEL_DEPTH_SCALE: Table = [
  [20, 0.62], [28, 0.78], [36, 0.96], [44, 1],
];

function lookup(table: Table, x: number): number {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    if (x <= x1) {
      const [x0, y0] = table[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return table[table.length - 1][1];
}

export function bezelAmplitude(halfMin: number): number {
  return lookup(BEZEL_AMPLITUDE, halfMin);
}

export function bezelDepthScale(halfMin: number): number {
  return lookup(BEZEL_DEPTH_SCALE, halfMin);
}

function bezelShape(depth: number): number {
  if (depth <= 0) return 1;
  const last = BEZEL_SHAPE.length - 1;
  // Past the table the tiny outward dip fades to zero over 4px.
  if (depth >= last) return BEZEL_SHAPE[last] * Math.max(0, 1 - (depth - last) / 4);
  const i = Math.floor(depth);
  const f = depth - i;
  return BEZEL_SHAPE[i] * (1 - f) + BEZEL_SHAPE[i + 1] * f;
}

// ---------- Module-level LRU caches (shared across all instances) ----------
const AA_WIDTH = 1.5;
const CACHE_LIMIT = 32;

function cacheGet<V>(cache: Map<string, V>, key: string): V | undefined {
  if (!cache.has(key)) return undefined;
  const v = cache.get(key) as V;
  cache.delete(key); cache.set(key, v);
  return v;
}
function cacheSet<V>(cache: Map<string, V>, key: string, value: V) {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}

const dispMapCache = new Map<string, string>();
const specMapCache = new Map<string, string>();

/**
 * Paints a W×H map at device resolution, visiting every pixel with the outward unit normal
 * and the depth (device px, >0 inside) of an exact rounded-rect SDF. Unlike clamping to an
 * inner rect, the depth keeps growing past the corner radius, so the bezel width is
 * independent of `border-radius` (inside small-radius corners the normal splits along the
 * diagonal, which is what the system glass does too).
 */
function paintSdfMap(
  W: number, H: number, R: number, dpr: number,
  visit: (data: Uint8ClampedArray, idx: number, nx: number, ny: number, depth: number, aa: number) => void,
): string {
  // Render at device-pixel resolution so the rounded-corner geometry isn't
  // upscaled (and stair-stepped) when the map paints on a HiDPI display.
  const Wd = Math.max(1, Math.round(W * dpr));
  const Hd = Math.max(1, Math.round(H * dpr));
  const hx = Wd / 2, hy = Hd / 2;
  const r = Math.max(0.5, Math.min(R * dpr, hx, hy));
  const aa = AA_WIDTH * dpr;

  const canvas = document.createElement('canvas');
  canvas.width = Wd; canvas.height = Hd;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(Wd, Hd);
  const data = img.data;

  for (let y = 0; y < Hd; y++) {
    const py = y + 0.5 - hy;
    const qy = Math.abs(py) - (hy - r);
    for (let x = 0; x < Wd; x++) {
      const px = x + 0.5 - hx;
      const qx = Math.abs(px) - (hx - r);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const outside = Math.sqrt(ox * ox + oy * oy);
      const sd = outside + Math.min(Math.max(qx, qy), 0) - r;
      let nx: number, ny: number;
      if (qx > 0 && qy > 0) { nx = ox / outside; ny = oy / outside; }
      else if (qx > qy) { nx = 1; ny = 0; }
      else { nx = 0; ny = 1; }
      if (px < 0) nx = -nx;
      if (py < 0) ny = -ny;
      visit(data, (y * Wd + x) * 4, nx, ny, -sd, aa);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

function generateDispMap(W: number, H: number, R: number, dpr: number): string {
  const cacheKey = `m|${W}|${H}|${R}|${dpr}`;
  const cached = cacheGet(dispMapCache, cacheKey);
  if (cached) return cached;
  const depthUnit = dpr * bezelDepthScale(Math.min(W, H) / 2);
  const url = paintSdfMap(W, H, R, dpr, (data, idx, nx, ny, depth, aa) => {
    if (depth < -aa) {
      data[idx] = 128; data[idx + 1] = 128; data[idx + 2] = 128; data[idx + 3] = 0;
      return;
    }
    let mag = 1;
    let alpha = 255;
    if (depth >= 0) {
      mag = bezelShape(depth / depthUnit);
    } else {
      mag = 1 + depth / aa;
      alpha = Math.round(255 * mag);
    }
    // Inward = against the outward normal.
    data[idx] = Math.max(0, Math.min(255, Math.round(128 - nx * mag * 127)));
    data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 - ny * mag * 127)));
    data[idx + 2] = 128;
    data[idx + 3] = alpha;
  });
  cacheSet(dispMapCache, cacheKey, url);
  return url;
}

function generateSpecMap(
  W: number, H: number, R: number,
  opts: { angleDeg: number; shininess: number; intensity: number },
  dpr: number,
): string {
  const { angleDeg, shininess, intensity } = opts;
  const cacheKey = `s|${W}|${H}|${R}|${dpr}|${angleDeg}|${shininess}|${intensity}`;
  const cached = cacheGet(specMapCache, cacheKey);
  if (cached) return cached;
  const angle = (angleDeg * Math.PI) / 180;
  const sx = Math.cos(angle);
  const sy = Math.sin(angle);
  const depthUnit = dpr * bezelDepthScale(Math.min(W, H) / 2);
  const url = paintSdfMap(W, H, R, dpr, (data, idx, nx, ny, depth, aa) => {
    if (depth < -aa) { data[idx + 3] = 0; return; }
    const mag = depth >= 0 ? Math.abs(bezelShape(depth / depthUnit)) : 1 + depth / aa;
    if (mag < 1e-4) { data[idx + 3] = 0; return; }
    const phong = Math.pow(Math.max(0, nx * sx + ny * sy), shininess);
    const c = Math.max(0, Math.min(255, Math.round(mag * phong * intensity * 255)));
    data[idx] = c; data[idx + 1] = c; data[idx + 2] = c; data[idx + 3] = c;
  });
  cacheSet(specMapCache, cacheKey, url);
  return url;
}

// ---------- Component ----------
export interface LiquidGlassProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style'> {
  /**
   * Multiplier on the measured macOS refraction strength, whose edge displacement grows with
   * the element's size (about 21px for a 56px-tall pill, 52px from ~190px up). Default 1.
   */
  refraction?: number;
  /** Chromatic aberration strength. Range 0–1. Default 0 (single-pass). */
  chroma?: number;
  /** Hex color for tint overlay. Default '#ffffff'. */
  tintColor?: string;
  /** Tint alpha. Range 0–1. 0 leaves CSS background untouched. Default 0. */
  tintAlpha?: number;
  /** CSS blur in px. Range 0–20. Default 6. */
  blur?: number;
  /** CSS saturate in %. Range 100–220. Default 140. */
  saturate?: number;
  /** Edge highlight intensity. Range 0–1. Default 0.55. */
  specular?: number;
  /** Highlight direction in degrees. Range -180–180. Default -60. */
  lightAngle?: number;
  /** Corner radius in px. If omitted, reads computed `border-radius`; falls back to capsule (min(W,H)/2). */
  radius?: number;
  /**
   * Drop shadow, as a CSS box-shadow value. Exposed as `--glass-shadow`; global.css layers
   * the hairline rim over it, so don't set `box-shadow` / `shadow-*` on the element itself.
   */
  shadow?: string;
  /** Forwarded to the inner div. */
  style?: CSSProperties;
  /** Content rendered inside the glass element. */
  children?: ReactNode;
}

export const LiquidGlass = forwardRef<HTMLDivElement, LiquidGlassProps>(function LiquidGlass(
  {
    refraction = 1,
    chroma = 0,
    tintColor = '#ffffff',
    tintAlpha = 0,
    blur = 6,
    saturate = 140,
    specular = 0.55,
    lightAngle = -60,
    radius,
    shadow,
    className,
    style,
    children,
    ...rest
  },
  forwardedRef,
) {
  // useId() returns ":r1:" — strip colons so url(#…) is a clean ident
  const filterId = `lg-${useId().replace(/:/g, '')}`;
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ W: number; H: number; R: number }>({ W: 0, H: 0, R: 0 });

  const setRefs = (node: HTMLDivElement | null) => {
    innerRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  // Measure size + resolve effective radius (prop > computed border-radius > capsule)
  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const W = Math.max(1, Math.round(el.offsetWidth));
      const H = Math.max(1, Math.round(el.offsetHeight));
      const halfMin = Math.min(W, H) / 2;
      let R: number;
      if (radius != null) {
        R = Math.max(0.5, Math.min(radius, halfMin));
      } else {
        const cs = getComputedStyle(el);
        const computedR = parseFloat(cs.borderTopLeftRadius) || 0;
        R = computedR > 0 ? Math.max(0.5, Math.min(computedR, halfMin)) : halfMin;
      }
      setSize((prev) => (prev.W === W && prev.H === H && prev.R === R ? prev : { W, H, R }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [radius]);

  // Cap at 2× — beyond that the 4× pixel cost buys no visible edge quality.
  const dpr = useMemo(
    () => (typeof window !== 'undefined' ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 2) : 1),
    [],
  );

  const { mapUrl, specUrl } = useMemo(() => {
    if (!size.W || !size.H) return { mapUrl: '', specUrl: '' };
    return {
      mapUrl: generateDispMap(size.W, size.H, size.R, dpr),
      specUrl: generateSpecMap(size.W, size.H, size.R, {
        angleDeg: lightAngle, shininess: 6, intensity: specular,
      }, dpr),
    };
  }, [size.W, size.H, size.R, lightAngle, specular, dpr]);

  // Gate the SVG refraction behind the maps being *decoded*, not just generated.
  // Until then the backdrop-filter omits url(#…) and falls back to clean frosted
  // glass — referencing an incomplete/unloaded filter graph is what renders the
  // degraded look while the page's images are still streaming in.
  const [refractionReady, setRefractionReady] = useState(false);
  useEffect(() => {
    if (!mapUrl) {
      setRefractionReady(false);
      return;
    }
    let cancelled = false;
    // Data-URL decode runs off the network path, so this isn't throttled behind
    // <img> downloads; it also warms the cache so feImage paints instantly.
    const decode = (src: string) => {
      if (!src) return Promise.resolve();
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => undefined);
    };
    void Promise.all([decode(mapUrl), decode(specUrl)]).then(() => {
      if (!cancelled) setRefractionReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [mapUrl, specUrl]);

  const useSplit = chroma > 0;
  // feDisplacementMap moves by scale × (channel − 0.5), so a full-scale channel moves by scale / 2.
  const baseScale = 2 * bezelAmplitude(Math.min(size.W, size.H) / 2) * refraction;
  const spread = useSplit ? baseScale * chroma * 0.15 : 0;

  // color-mix keeps this working for both hex literals and CSS vars (var(--glass-tint)).
  const tintBg =
    tintAlpha > 0
      ? `color-mix(in srgb, ${tintColor} ${Math.round(tintAlpha * 1000) / 10}%, transparent)`
      : undefined;
  const cssFilter = refractionReady
    ? `blur(${blur}px) saturate(${saturate}%) url(#${filterId})`
    : `blur(${blur}px) saturate(${saturate}%)`;

  // SVG <defs> renders next to the glass div; #filterId is global so both find each other
  return (
    <>
      <svg
        aria-hidden="true"
        focusable="false"
        style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
      >
        <defs>
          <filter
            id={filterId}
            colorInterpolationFilters="sRGB"
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={size.W || 1}
            height={size.H || 1}
          >
            {mapUrl && (
              <feImage
                result="map" x="0" y="0"
                width={size.W} height={size.H}
                preserveAspectRatio="none"
                href={mapUrl} xlinkHref={mapUrl}
              />
            )}
            {specUrl && (
              <feImage
                result="spec" x="0" y="0"
                width={size.W} height={size.H}
                preserveAspectRatio="none"
                href={specUrl} xlinkHref={specUrl}
              />
            )}

            {useSplit ? (
              <>
                <feColorMatrix in="SourceGraphic" type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="srcR" />
                <feColorMatrix in="SourceGraphic" type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="srcG" />
                <feColorMatrix in="SourceGraphic" type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="srcB" />
                <feDisplacementMap in="srcR" in2="map"
                  xChannelSelector="R" yChannelSelector="G"
                  scale={baseScale - spread} result="dispR" />
                <feDisplacementMap in="srcG" in2="map"
                  xChannelSelector="R" yChannelSelector="G"
                  scale={baseScale} result="dispG" />
                <feDisplacementMap in="srcB" in2="map"
                  xChannelSelector="R" yChannelSelector="G"
                  scale={baseScale + spread} result="dispB" />
                <feBlend in="dispR" in2="dispG" mode="screen" result="dispRG" />
                <feBlend in="dispRG" in2="dispB" mode="screen" result="refracted" />
              </>
            ) : (
              <feDisplacementMap
                in="SourceGraphic" in2="map"
                xChannelSelector="R" yChannelSelector="G"
                scale={baseScale} result="refracted"
              />
            )}

            <feBlend in="spec" in2="refracted" mode="screen" />
          </filter>
        </defs>
      </svg>

      <div
        ref={setRefs}
        className={className ? `glass-surface ${className}` : 'glass-surface'}
        style={{
          backdropFilter: cssFilter,
          WebkitBackdropFilter: cssFilter,
          backgroundColor: tintBg,
          ...(shadow ? { '--glass-shadow': shadow } : null),
          ...style,
        } as CSSProperties}
        {...rest}
      >
        {children}
      </div>
    </>
  );
});

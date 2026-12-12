// =============================================================
// glass.ts — optical tuning for every LiquidGlass surface.
//
// One preset per glass shell so the look can be tuned from here
// without touching component markup: the optical params plus the
// drop shadow under the glass. Layout / position stays in each
// component's `className`, since that's structural.
//
// `tintColor` is always the themed `var(--glass-tint)` (see theme.ts).
// `tintAlpha` is the default — article pages override it per instance
// through the `glassTintAlpha` prop (PostDetailPage.astro).
// `shadow` is a plain CSS box-shadow value; the hairline rim
// (--glass-stroke) is layered on top of it in global.css.
// =============================================================

export type GlassPreset = {
  chroma: number; // chromatic aberration strength (0–1)
  blur: number; // backdrop blur in px
  // Refraction geometry follows the measured macOS profile (see LiquidGlass.tsx);
  // optional multiplier on its strength, default 1.
  refraction?: number;
  saturate: number; // backdrop saturate in %
  tintColor: string; // tint fed into the glass (themed var)
  tintAlpha: number; // default tint opacity (0–1)
  shadow: string; // drop shadow (CSS box-shadow: x y blur spread color)
};

const TINT = 'var(--glass-tint)';

// Hero arrows and track pagers share their optics, but not their shadow.
const carouselOptics = { chroma: 0.34, blur: 1.7, saturate: 150, tintColor: TINT, tintAlpha: 0.3 };

export const glassPresets = {
  // FloatingGlass — top toolbar (search / theme / language)
  toolbar: {
    chroma: 0.38, blur: 0.4, saturate: 155, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 28px 96px -24px rgba(10, 10, 10, 0.58)',
  },
  // FloatingGlass — left vertical rail (desktop); cast toward the page
  sideRail: {
    chroma: 0.34, blur: 2.2, saturate: 150, tintColor: TINT, tintAlpha: 0.3,
    shadow: '12px 28px 96px -24px rgba(10, 10, 10, 0.9)',
  },
  // FloatingGlass — language + mobile dropdown popovers
  menu: {
    chroma: 0.46, blur: 0.4, saturate: 170, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 32px 96px -34px rgba(10, 10, 10, 0.86)',
  },
  // CommandPalette — ⌘K search modal
  commandPalette: {
    chroma: 0.36, blur: 0.4, saturate: 155, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 36px 110px -38px rgba(0, 0, 0, 0.86)',
  },
  // NowQueueGlass — bottom-right "now drafting" card
  nowQueue: {
    chroma: 0.38, blur: 0.4, saturate: 220, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 38px 110px -38px rgba(0, 0, 0, 0.9)',
  },
  // PostFilterGlass — sticky tag-filter bar
  postFilter: {
    chroma: 0.34, blur: 0.4, saturate: 155, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 24px 78px -30px rgba(10, 10, 10, 0.82)',
  },
  // MobileGlassDock — bottom floating dock (mobile)
  mobileDock: {
    chroma: 0.36, blur: 0.4, saturate: 160, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 30px 88px -32px rgba(10, 10, 10, 0.86)',
  },
  // HeroGlass — homepage hero side card
  hero: {
    chroma: 0.42, blur: 0.4, saturate: 160, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 36px 100px -38px rgba(10, 10, 10, 0.88)',
  },
  // ProgressGlass — right-side reading-progress rail
  progress: {
    chroma: 0.36, blur: 2.2, saturate: 155, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 34px 100px -34px rgba(10, 10, 10, 0.86)',
  },

  // HomePage — hero carousel prev / next arrows
  heroArrow: { ...carouselOptics, shadow: '0 24px 70px -42px rgba(0, 0, 0, 0.86)' },
  // HomePage — volume / latest-posts track pager buttons
  pager: { ...carouselOptics, shadow: '0 28px 90px -34px rgba(0, 0, 0, 0.9)' },
  // HomePage — post / tag / minute stats capsule in the hero
  segmented: {
    chroma: 0.36, blur: 1.7, saturate: 155, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 24px 80px -42px rgba(0, 0, 0, 0.86)',
  },
  // HomePage — small floating pill (e.g. socials count)
  pill: {
    chroma: 0.28, blur: 1.6, saturate: 130, tintColor: TINT, tintAlpha: 0.3,
    shadow: '0 24px 70px -38px rgba(0, 0, 0, 0.9)',
  },
} satisfies Record<string, GlassPreset>;

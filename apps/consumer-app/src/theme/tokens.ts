/**
 * Woja tokens — single source of truth. No hex outside this file.
 * Canonical names first; component aliases derived below them.
 */

const brand = {
  // Woja greens, taken from the logo: deep forest for type and primary
  // actions, lime for highlights.
  primary: "#0E3B21", // primary actions
  primaryDark: "#082814", // pressed state
  secondary: "#0E3B21", // display type
  accent: "#0E3B21", // filled icon buttons (white icon on top)

  background: "#ffffff",
  surface: "#F3F6F0", // soft inset panels
  foreground: "#0E3B21",
  muted: "#5E6B60", // body copy
  border: "#E6EBE2",
  input: "#F3F6F0",
  ring: "#7CC40F",

  onPrimary: "#ffffff",

  danger: "#C2402F", // form/auth error text

  // ---- brand accents, from the logo and the basket ----
  lime: "#7CC40F",
  limeSoft: "#EEF7E0",
  limeText: "#3F7A06", // lime-family text that passes contrast on white
  sunshine: "#F5C04A",
  coral: "#D9493C",
  sky: "#3EC1F3",
  ink900: "#0E3B21",
} as const;

export const color = {
  ...brand,

  // ---- aliases used by screens/components ----
  ink: brand.secondary, // dark CTA fills, icons on light
  canvas: "#F7F8F4", // app background (soft off-white)
  card: brand.background, // white cards
  panel: brand.surface, // inset surfaces
  text: brand.foreground,
  textMuted: "#5E6B60",
  textFaint: "#8A958C",
  line: brand.border, // hairline borders
  lineStrong: "#D5DDD1",
  onInk: brand.onPrimary, // text/icon on dark green
  skeleton: "#ECF0E8",
  skeletonHi: "#F6F8F3",
  dangerSoft: "#FDF0EE",
} as const;

/**
 * Soft elevation for cards and floating controls. `level` 1–6: higher
 * floats further. No borders, no hard offsets — the app should feel calm.
 */
export function soft(level = 2) {
  return {
    shadowColor: "#0E3B21",
    shadowOffset: { width: 0, height: Math.round(level * 1.5) },
    shadowOpacity: 0.06 + level * 0.012,
    shadowRadius: level * 4,
    elevation: Math.min(level + 1, 8),
  } as const;
}

/**
 * Kept for older screens: once a hard "sticker" border + offset shadow, now
 * the same soft elevation as everything else.
 */
export function stickerShadow(_borderColor: string = color.ink900, offset = 4) {
  return soft(Math.max(1, Math.round(offset / 1.5)));
}

/** Category tints for product image slots — low saturation, calm wall. */
export const tint = {
  produce: "#E6F0E9",
  drink: "#EBEEF1",
  bakery: "#F3EDE3",
  pharmacy: "#E7EFF5",
  fashion: "#EFEFF1",
  home: "#EFECF3",
  electronics: "#E8EEF7",
  jewelry: "#F6EEDD",
  groceries: "#EAF3E3",
  thrift: "#EFE9E2",
  food: "#F5E9E3",
} as const;

export type TintKey = keyof typeof tint;

export const radius = {
  chip: 999,
  input: 14,
  button: 16,
  card: 20,
  panel: 32,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  gutter: 20,
} as const;

/** Plus Jakarta Sans. Body ≥14, line-height ~1.5. */
export const type = {
  eyebrow: {
    fontFamily: "Jakarta_600",
    fontSize: 11,
    letterSpacing: 1.4,
    color: color.muted,
  },
  display: {
    // Fredoka (not Jakarta) — its rounded shapes are the "cartoon" headline
    // treatment, used consistently across splash/onboarding/auth/home.
    fontFamily: "Fredoka_600",
    fontSize: 28,
    lineHeight: 36,
    color: color.secondary,
  },
  title: {
    fontFamily: "Jakarta_700",
    fontSize: 20,
    lineHeight: 27,
    color: color.foreground,
  },
  section: { fontFamily: "Jakarta_600", fontSize: 16, color: color.foreground },
  body: {
    fontFamily: "Jakarta_400",
    fontSize: 14,
    lineHeight: 21,
    color: color.muted,
  },
  label: { fontFamily: "Jakarta_500", fontSize: 13, color: color.foreground },
  button: { fontFamily: "Jakarta_600", fontSize: 15 },
  meta: { fontFamily: "Jakarta_400", fontSize: 12, color: color.muted },
} as const;

export const HIT = { top: 10, bottom: 10, left: 10, right: 10 };

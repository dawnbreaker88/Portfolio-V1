// One number runs the pull. Travel (px) goes in, the whole pose comes out,
// so a finger can catch the card anywhere and send it either way.
import { pull } from './motion'

export const RATIO = 1.586

export interface Layout {
  vw: number
  vh: number
  /** Phone on its side: controls go beside the card. */
  land: boolean
  /** The card in the hand. */
  W: number
  H: number
  topOpen: number
  yOpen: number
  /** The card in the pocket. */
  s0: number
  w0: number
  h0: number
  yHome: number
  /** Wallet: width, top of the back panel, top of the front pocket, bottom. */
  walletW: number
  panelTop: number
  lip: number
  yb: number
  /** Travel: end of the exact follow, clear of the lip, all the way out. */
  U1: number
  E: number
  Q: number
  /** Curve constants. */
  uE: number
  D: number
  mE: number
  Sc: number
  Sopen: number
}

export function layout(vw: number, vh: number): Layout {
  const land = vh < 440 && vw > vh
  const big = vw >= 700 && vh >= 700
  const H = Math.min(0.769 * vw * RATIO, land ? vh - 32 : vh - 124, 539)
  const W = H / RATIO
  const topOpen = land ? (vh - H) / 2 : Math.max(24, (vh - H) / 2 - 10)
  const yb = vh - (land ? vh * 0.06 : big ? vh * 0.15 : vh * 0.11)
  const safe = land ? 14 : 24
  const s0 = Math.min(0.76, (yb - safe) / (1.531 * H))
  const h0 = H * s0
  const w0 = W * s0
  const top = yb - 0.045 * h0 - h0
  const lip = top + 0.19 * h0
  const E = 0.81 * h0 + 10
  const U1 = pull.threshold * E
  // How high the card itself may rise by the time it is clear. The wallet gives the rest.
  const uE = Math.min(top - safe, 0.72 * E)
  // Rubber band length: resistance starts at nothing and only ever grows.
  let lo = 1
  let hi = 5000
  for (let i = 0; i < 60; i++) {
    const d = (lo + hi) / 2
    if (d * (1 - Math.exp(-(E - U1) / d)) < uE - U1) lo = d
    else hi = d
  }
  const D = (lo + hi) / 2
  const Sc = E - uE
  return {
    vw, vh, land, W, H, topOpen, yOpen: topOpen + H / 2, s0, w0, h0, yHome: top + h0 / 2,
    walletW: w0 * 1.116, panelTop: lip - 0.11 * h0, lip, yb,
    U1, E, Q: 1.7 * E, uE, D, mE: Math.exp(-(E - U1) / D), Sc, Sopen: Math.max(Sc + 40, 0.74 * E),
  }
}

export interface Pose {
  /** Centre of the card on screen, and its size against the open card. */
  y: number
  k: number
  /** How far the wallet has dropped. */
  drop: number
}

const hermite = (t: number, a: number, b: number, ma: number) => {
  const t2 = t * t
  const t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * ma + (3 * t2 - 2 * t3) * b
}

/** Below zero the card has hit the bottom of the pocket, so it bounces instead of going through. */
export function pose(L: Layout, travel: number): Pose {
  const q = Math.abs(travel)
  if (q <= L.U1) return { y: L.yHome - q, k: L.s0, drop: 0 }
  if (q <= L.E) {
    const up = L.U1 + L.D * (1 - Math.exp(-(q - L.U1) / L.D))
    return { y: L.yHome - up, k: L.s0, drop: q - up }
  }
  const len = L.Q - L.E
  const w = (q - L.E) / len
  const t = Math.min(w, 1)
  const past = w > 1 ? 1 + (w - 1) * 0.35 : w
  return {
    y: L.yHome - hermite(t, L.uE, L.yHome - L.yOpen, L.mE * len),
    k: L.s0 + (1 - L.s0) * past ** 1.5,
    drop: hermite(t, L.Sc, L.Sopen, (1 - L.mE) * len),
  }
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** 0 at the lip, 1 a short way above it. Turn, tilt and hand all go through this, so the card meets the leather straight. */
export const freedom = (L: Layout, q: number) => smooth(L.E, L.E + (L.Q - L.E) * 0.3, q)
/** 0 at the lip, 1 when the card is fully in front of you. */
export const forward = (L: Layout, q: number) => clamp((q - L.E) / (L.Q - L.E), 0, 1)

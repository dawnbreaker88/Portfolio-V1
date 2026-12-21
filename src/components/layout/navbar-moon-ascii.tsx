"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { cn } from "@/lib/utils";

export type NavbarAsciiVariant =
  | "braille"
  | "dots"
  | "kyoto"
  | "stroll"
  | "moon"
  // new
  | "bounce"
  | "saturn"
  | "wave"
  | "fireflies"
  | "sleepy"
  | "rain";

const VARIANT_ORDER: { id: NavbarAsciiVariant; label: string }[] = [
  { id: "braille", label: "Braille Moon" },
  { id: "saturn", label: "Ringed Planet" },
  { id: "bounce", label: "Bouncy Ball" },
 
  { id: "fireflies", label: "Fireflies" },
  { id: "wave", label: "Moonlit Waves" },
  { id: "sleepy", label: "Sleepy Cat" },
  { id: "rain", label: "Rain Cloud" },
  { id: "dots", label: "Halftone Dots" },
  { id: "kyoto", label: "Moon Pond" },
  { id: "stroll", label: "Night Cat" },
  { id: "moon", label: "ASCII Moon" },
];

const COLS = 26;
const ROWS = 5;
const RAMP_CLASSIC = " .:-=+*#%@";
const RAMP_DOTS = " ·∙•●";

// 4x4 Bayer matrix normalized to [-0.45, 0.45] for clean halftone dithering
const BAYER4 = [
  0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5,
].map((v) => v / 16 - 0.45);

// Braille dot bitmasks for 2x4 subpixel cells: [row][col]
const BRAILLE_BITS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
] as const;

const STARS = [
  { x: 1, y: 0, ch: "·", phase: 0.4, speed: 1.3 },
  { x: 4, y: 3, ch: "+", phase: 2.1, speed: 0.9 },
  { x: 6, y: 1, ch: ".", phase: 4.5, speed: 1.7 },
  { x: 2, y: 4, ch: "·", phase: 1.2, speed: 1.1 },
  { x: 20, y: 0, ch: ".", phase: 3.3, speed: 1.5 },
  { x: 23, y: 1, ch: "+", phase: 0.9, speed: 1.0 },
  { x: 21, y: 4, ch: "·", phase: 5.0, speed: 1.4 },
  { x: 24, y: 3, ch: "·", phase: 2.7, speed: 1.2 },
] as const;

function hash2(ix: number, iy: number): number {
  let h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function lunarNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function getLightDir(time: number, scrollProgress: number) {
  const phaseAngle = scrollProgress * Math.PI * 2 + time * 0.42 + 0.95;
  const lx = Math.sin(phaseAngle);
  const ly = -0.22;
  const lz = Math.cos(phaseAngle);
  const len = Math.hypot(lx, ly, lz) || 1;
  return { nlx: lx / len, nly: ly / len, nlz: lz / len };
}

function sampleMoonBrightness(
  dx: number,
  dy: number,
  spin: number,
  light: { nlx: number; nly: number; nlz: number }
): number {
  const r2 = dx * dx + dy * dy;
  if (r2 > 1) return -1;

  const nz = Math.sqrt(Math.max(0, 1 - r2));
  const dot = dx * light.nlx + dy * light.nly + nz * light.nlz;
  const lon = Math.atan2(dx, nz) + spin;
  const maria =
    0.72 +
    0.28 *
      (lunarNoise(lon * 2.4, dy * 2.6 + 4.1) * 0.65 +
        lunarNoise(lon * 5.2 + 1.7, dy * 5.0) * 0.35);
  const diffuse = Math.max(0, dot);
  const rimGlow = Math.pow(1 - nz, 2.2) * 0.14;
  return Math.min(1, Math.max(0.06, (diffuse * 0.92 + 0.08) * maria + rimGlow));
}

/* -------------------------------------------------------------------------- */
/*  Braille pixel canvas (52 x 20 subpixels) — used by the new smooth variants */
/* -------------------------------------------------------------------------- */

const SUB_W = COLS * 2;
const SUB_H = ROWS * 4;
// Braille subpixels are slightly wider than tall, so circles need ~1.18x height
const ASPECT = 1.18;

type Canvas = Uint8Array;

const newCanvas = (): Canvas => new Uint8Array(SUB_W * SUB_H);

function plot(c: Canvas, x: number, y: number, on = 1) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || px >= SUB_W || py < 0 || py >= SUB_H) return;
  c[py * SUB_W + px] = on;
}

function isOn(c: Canvas, x: number, y: number): boolean {
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || px >= SUB_W || py < 0 || py >= SUB_H) return false;
  return c[py * SUB_W + px] === 1;
}

function fillEllipse(
  c: Canvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  on = 1
) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny <= 1) plot(c, x, y, on);
    }
  }
}

function drawLine(
  c: Canvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    plot(c, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
  }
}

function sparkle(c: Canvas, x: number, y: number, big: boolean) {
  plot(c, x, y);
  plot(c, x - 1, y);
  plot(c, x + 1, y);
  plot(c, x, y - 1);
  plot(c, x, y + 1);
  if (big) {
    plot(c, x, y - 2);
    plot(c, x, y + 2);
  }
}

function drawStars(c: Canvas, time: number, maxRow = ROWS) {
  for (const s of STARS) {
    if (s.y >= maxRow) continue;
    if (Math.sin(time * s.speed * 2.4 + s.phase) > 0.1) {
      const px = s.x * 2;
      const py = s.y * 4 + 1;
      if (!isOn(c, px, py)) plot(c, px, py);
    }
  }
}

function canvasToBraille(c: Canvas): string {
  const lines: string[] = [];
  for (let row = 0; row < ROWS; row++) {
    let line = "";
    for (let col = 0; col < COLS; col++) {
      let mask = 0;
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          if (c[(row * 4 + sy) * SUB_W + col * 2 + sx]) {
            mask |= BRAILLE_BITS[sy]![sx]!;
          }
        }
      }
      line += String.fromCharCode(0x2800 + mask);
    }
    lines.push(line);
  }
  return lines.join("\n");
}

/* -------------------------------------------------------------------------- */
/*  Text-grid helpers (for the sprite based variants)                         */
/* -------------------------------------------------------------------------- */

const blankGrid = (): string[][] =>
  Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => " "));

function put(grid: string[][], x: number, y: number, ch: string) {
  if (y >= 0 && y < ROWS && x >= 0 && x < COLS) grid[y]![x] = ch;
}

function blit(grid: string[][], sprite: string[], x: number, y: number) {
  sprite.forEach((line, r) => {
    for (let c = 0; c < line.length; c++) {
      const ch = line[c]!;
      if (ch !== " ") put(grid, x + c, y + r, ch);
    }
  });
}

const gridToString = (grid: string[][]) => grid.map((r) => r.join("")).join("\n");

/* -------------------------------------------------------------------------- */
/*  Existing renderers (unchanged)                                            */
/* -------------------------------------------------------------------------- */

function renderClassicOrDots(
  time: number,
  scrollProgress: number,
  ramp: string,
  dithered: boolean
): string {
  const light = getLightDir(time, scrollProgress);
  const spin = time * 0.22;
  const cx = (COLS - 1) / 2;
  const cy = (ROWS - 1) / 2;
  const rx = 4.1;
  const ry = 2.4;

  const lines: string[] = [];
  for (let row = 0; row < ROWS; row++) {
    let line = "";
    for (let col = 0; col < COLS; col++) {
      const dx = (col - cx) / rx;
      const dy = (row - cy) / ry;
      const b = sampleMoonBrightness(dx, dy, spin, light);
      if (b >= 0) {
        const dither = dithered
          ? BAYER4[(row & 3) * 4 + (col & 3)]! * 0.32
          : 0;
        const v = Math.min(1, Math.max(0.05, b + dither));
        const idx = Math.min(
          ramp.length - 1,
          Math.max(1, Math.round(v * (ramp.length - 1)))
        );
        line += ramp[idx];
      } else {
        const star = STARS.find((s) => s.x === col && s.y === row);
        if (star) {
          const twinkle = Math.sin(time * star.speed * 2.4 + star.phase);
          line += twinkle > 0.15 ? star.ch : twinkle > -0.35 ? "." : " ";
        } else {
          line += " ";
        }
      }
    }
    lines.push(line);
  }
  return lines.join("\n");
}

function renderBrailleMoon(time: number, scrollProgress: number): string {
  const light = getLightDir(time, scrollProgress);
  const spin = time * 0.22;
  const subW = COLS * 2;
  const subH = ROWS * 4;
  // Subpixel center; cell ratio ~1.68 height/width -> 2x4 grid matches ~0.84x vertical stretch
  const cx = (subW - 1) / 2;
  const cy = (subH - 1) / 2;
  const radius = 8.6;

  const lines: string[] = [];
  for (let row = 0; row < ROWS; row++) {
    let line = "";
    for (let col = 0; col < COLS; col++) {
      let mask = 0;
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          const px = col * 2 + sx;
          const py = row * 4 + sy;
          const dx = (px - cx) / (radius * 0.85);
          const dy = (py - cy) / radius;
          const b = sampleMoonBrightness(dx, dy, spin, light);
          if (b >= 0) {
            const threshold = 0.5 + BAYER4[(py & 3) * 4 + (px & 3)]!;
            if (b > threshold) {
              mask |= BRAILLE_BITS[sy]![sx]!;
            }
          } else if (sx === 0 && sy === 1) {
            const star = STARS.find((s) => s.x === col && s.y === row);
            if (star && Math.sin(time * star.speed * 2.4 + star.phase) > 0.1) {
              mask |= BRAILLE_BITS[sy]![sx]!;
            }
          }
        }
      }
      line += String.fromCharCode(0x2800 + mask);
    }
    lines.push(line);
  }
  return lines.join("\n");
}

function renderKyotoPond(time: number, scrollProgress: number): string {
  const light = getLightDir(time, scrollProgress);
  const spin = time * 0.22;
  const cx = (COLS - 1) / 2;
  const cy = 1.3;
  const rx = 3.1;
  const ry = 1.6;

  const lines: string[] = [];
  // Top 3 rows: moon + sky
  for (let row = 0; row < 3; row++) {
    let line = "";
    for (let col = 0; col < COLS; col++) {
      const dx = (col - cx) / rx;
      const dy = (row - cy) / ry;
      const b = sampleMoonBrightness(dx, dy, spin, light);
      if (b >= 0) {
        const idx = Math.min(
          RAMP_DOTS.length - 1,
          Math.max(1, Math.round(b * (RAMP_DOTS.length - 1)))
        );
        line += RAMP_DOTS[idx];
      } else {
        const star = STARS.find((s) => s.x === col && s.y === row);
        if (star) {
          const twinkle = Math.sin(time * star.speed * 2.4 + star.phase);
          line += twinkle > 0.1 ? star.ch : " ";
        } else {
          line += " ";
        }
      }
    }
    lines.push(line);
  }

  // Bottom 2 rows: shimmering water reflection ripples
  const waveChars = " ·-~=";
  for (let row = 3; row < ROWS; row++) {
    let line = "";
    const depth = row - 2;
    for (let col = 0; col < COLS; col++) {
      const distFromMoon = Math.abs(col - cx);
      const shimmer =
        Math.exp(-(distFromMoon * distFromMoon) / (10 + depth * 6)) *
        (0.55 + 0.45 * Math.sin(col * 1.15 - time * (3.2 + depth) + depth * 2.1));
      const base =
        0.18 * (0.5 + 0.5 * Math.sin(col * 0.7 + time * 1.8 + depth * 1.5));
      const intensity = Math.min(1, Math.max(0, shimmer * 0.85 + base));
      const idx = Math.round(intensity * (waveChars.length - 1));
      line += waveChars[idx];
    }
    lines.push(line);
  }
  return lines.join("\n");
}

function renderNightCat(time: number, scrollProgress: number): string {
  const grid: string[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => " ")
  );

  // Twinkling stars
  for (const star of STARS) {
    if (star.y < 3) {
      const twinkle = Math.sin(time * star.speed * 2.2 + star.phase);
      if (twinkle > -0.2) {
        grid[star.y]![star.x] = twinkle > 0.25 ? star.ch : ".";
      }
    }
  }

  // Small moon in the upper right sky shifting slightly with scroll
  const moonChars = ["(", "☾", "D", "O"];
  const moonChar = moonChars[Math.floor(scrollProgress * 3.99) % moonChars.length]!;
  grid[0]![18] = moonChar;
  grid[0]![19] = "·";

  // Cat walks smoothly across center area driven by scroll + idle sway
  const walkPos = Math.round(7 + Math.sin(scrollProgress * Math.PI * 2 + time * 0.35) * 3);
  const blink = Math.sin(time * 1.6) > 0.9;
  const step = Math.floor((time * 4 + scrollProgress * 20) % 2);
  const tail = step === 0 ? "~" : "s";
  const eyes = blink ? "-.-" : "o.o";

  const catLines = [
    ` /\\ /\\ `,
    `(${eyes})${tail}`,
    step === 0 ? ` > ^ < ` : `  >^<  `,
  ];

  for (let r = 0; r < catLines.length; r++) {
    const rowStr = catLines[r]!;
    const targetRow = r + 2;
    for (let c = 0; c < rowStr.length; c++) {
      const targetCol = walkPos + c;
      if (targetCol >= 0 && targetCol < COLS && rowStr[c] !== " ") {
        grid[targetRow]![targetCol] = rowStr[c]!;
      }
    }
  }

  return grid.map((r) => r.join("")).join("\n");
}

/* -------------------------------------------------------------------------- */
/*  NEW: Ringed planet — dithered shaded sphere, double ring, tiny moon        */
/* -------------------------------------------------------------------------- */

function renderSaturn(time: number, scrollProgress: number): string {
  const c = newCanvas();
  const cx = 26;
  const cy = 10;
  const rx = 6.2;
  const ry = rx * ASPECT;
  const light = getLightDir(time * 0.5, scrollProgress);
  const spin = time * 0.3;
  const tilt = -0.28 + Math.sin(time * 0.4) * 0.04;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  const insidePlanet = (x: number, y: number) => {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    return nx * nx + ny * ny < 1;
  };

  const ringPoint = (a: number, b: number, t: number) => {
    const ex = Math.cos(t) * a;
    const ey = Math.sin(t) * b;
    return { x: cx + ex * cosT - ey * sinT, y: cy + ex * sinT + ey * cosT };
  };

  const RINGS = [
    { a: 22, b: 4.4 },
    { a: 17.5, b: 3.4 },
  ];
  const STEPS = 180;

  // 1) back half of rings (hidden behind the planet)
  for (const ring of RINGS) {
    for (let i = 0; i <= STEPS; i++) {
      const t = (i / STEPS) * Math.PI * 2;
      if (Math.sin(t) >= 0) continue;
      const p = ringPoint(ring.a, ring.b, t);
      if (!insidePlanet(p.x, p.y)) plot(c, p.x, p.y);
    }
  }

  // 2) shaded planet body
  for (let y = 0; y < SUB_H; y++) {
    for (let x = 0; x < SUB_W; x++) {
      const b = sampleMoonBrightness((x - cx) / rx, (y - cy) / ry, spin, light);
      if (b < 0) continue;
      const threshold = 0.5 + BAYER4[(y & 3) * 4 + (x & 3)]!;
      if (b * 1.15 > threshold) plot(c, x, y);
    }
  }

  // 3) front half of rings, with a clear gap above/below so they read on the planet
  const front: { x: number; y: number }[] = [];
  for (const ring of RINGS) {
    for (let i = 0; i <= STEPS; i++) {
      const t = (i / STEPS) * Math.PI * 2;
      if (Math.sin(t) < 0) continue;
      front.push(ringPoint(ring.a, ring.b, t));
    }
  }
  for (const p of front) {
    if (insidePlanet(p.x, p.y)) {
      plot(c, p.x, p.y - 1, 0);
      plot(c, p.x, p.y + 1, 0);
    }
  }
  for (const p of front) plot(c, p.x, p.y);

  // 4) tiny moon orbiting the planet
  const ang = time * 1.1;
  const mx = cx + Math.cos(ang) * 24;
  const my = cy + Math.sin(ang) * 7.5;
  if (Math.sin(ang) > 0 || !insidePlanet(mx, my)) {
    fillEllipse(c, mx, my, 1.4, 1.4 * ASPECT * 0.8);
  }

  drawStars(c, time);
  return canvasToBraille(c);
}

/* -------------------------------------------------------------------------- */
/*  NEW: Bouncy ball — squash & stretch, trail, shadow, glossy highlight      */
/* -------------------------------------------------------------------------- */

function renderBounce(time: number, scrollProgress: number): string {
  const c = newCanvas();
  const groundY = 18;
  const r = 3.4;

  const ballAt = (t: number) => {
    const p = Math.abs(Math.sin(t * 3.2));
    const x = 26 + Math.sin(t * 0.8 + scrollProgress * 6) * 15;
    const squash = Math.pow(1 - p, 5) * 0.34;
    const rx = r * (1 + squash);
    const ry = r * ASPECT * (1 - squash);
    const y = groundY - ry - p * 9;
    return { x, y, rx, ry, p };
  };

  // dotted ground
  for (let x = 0; x < SUB_W; x += 3) plot(c, x, 19);

  const ball = ballAt(time);

  // shadow shrinks as the ball rises
  fillEllipse(c, ball.x, 19, 1.5 + (1 - ball.p) * 4.5, 0.7);

  // motion trail
  for (let k = 1; k <= 6; k++) {
    const t = ballAt(time - k * 0.065);
    if (k % 2 === 0 || k < 3) plot(c, t.x, t.y);
  }

  // ball with a glossy highlight
  fillEllipse(c, ball.x, ball.y, ball.rx, ball.ry);
  plot(c, ball.x - ball.rx * 0.4, ball.y - ball.ry * 0.45, 0);
  plot(c, ball.x - ball.rx * 0.4 + 1, ball.y - ball.ry * 0.45, 0);

  return canvasToBraille(c);
}

/* -------------------------------------------------------------------------- */
/*  NEW: Fireflies — glowing pulses over swaying grass                         */
/* -------------------------------------------------------------------------- */

const FLIES = Array.from({ length: 9 }, (_, i) => ({
  fx: 0.35 + hash2(i, 1) * 0.5,
  fy: 0.3 + hash2(i, 2) * 0.5,
  px: hash2(i, 3) * Math.PI * 2,
  py: hash2(i, 4) * Math.PI * 2,
  ph: hash2(i, 5) * Math.PI * 2,
  sp: 0.8 + hash2(i, 6) * 0.8,
}));

function renderFireflies(time: number): string {
  const c = newCanvas();

  // grass
  for (let x = 0; x < SUB_W; x += 3) {
    const h = 2 + Math.floor(hash2(x, 7) * 3);
    const sway = Math.sin(time * 1.6 + x * 0.4) * 1.3;
    drawLine(c, x, 19, x + sway, 19 - h);
  }

  // fireflies
  for (const f of FLIES) {
    const x = 26 + Math.sin(time * f.fx + f.px) * 22;
    const y = 8 + Math.sin(time * f.fy * 1.3 + f.py) * 5.5;
    const glow = Math.sin(time * f.sp * 2.2 + f.ph);
    if (glow > -0.2) plot(c, x, y);
    if (glow > 0.5) {
      plot(c, x - 1, y);
      plot(c, x + 1, y);
      plot(c, x, y - 1);
      plot(c, x, y + 1);
    }
    if (glow > 0.88) sparkle(c, x, y, true);
  }

  drawStars(c, time, 2);
  return canvasToBraille(c);
}

/* -------------------------------------------------------------------------- */
/*  NEW: Moonlit waves — layered sines with a dithered water body              */
/* -------------------------------------------------------------------------- */

function renderWave(time: number, scrollProgress: number): string {
  const c = newCanvas();

  // crescent moon
  fillEllipse(c, 42, 4, 2.7, 2.7 * ASPECT);
  fillEllipse(c, 43.8, 3.4, 2.5, 2.8, 0);

  const amp = 3 + scrollProgress * 2;
  let prevY = 0;

  for (let x = 0; x < SUB_W; x++) {
    const y1 =
      9.5 +
      amp * Math.sin(x * 0.24 - time * 2.4) +
      1.2 * Math.sin(x * 0.55 + time * 1.3);

    // far, dotted wave
    const y2 = 6 + 2 * Math.sin(x * 0.35 + time * 1.5 + 2);
    if (x % 2 === 0 && y2 < y1 - 1.5) plot(c, x, y2);

    // front wave line
    if (x === 0) plot(c, x, y1);
    else drawLine(c, x - 1, prevY, x, y1);
    prevY = y1;

    // dithered water body that fades with depth
    for (let y = Math.ceil(y1) + 1; y < SUB_H; y++) {
      const density = Math.max(0.1, 0.62 - (y - y1) * 0.05);
      if (density > 0.5 + BAYER4[(y & 3) * 4 + (x & 3)]!) plot(c, x, y);
    }
  }

  drawStars(c, time, 2);
  return canvasToBraille(c);
}

/* -------------------------------------------------------------------------- */
/*  NEW: Sleepy cat — breathing, swishing tail, floating z's                   */
/* -------------------------------------------------------------------------- */

function renderSleepyCat(time: number): string {
  const grid = blankGrid();

  for (const star of STARS) {
    if (star.y < 3) {
      const twinkle = Math.sin(time * star.speed * 2.2 + star.phase);
      if (twinkle > -0.2) put(grid, star.x, star.y, twinkle > 0.25 ? star.ch : ".");
    }
  }
  put(grid, 2, 0, "☾");

  const inhale = Math.sin(time * 1.5) > 0;
  const tail = Math.sin(time * 0.9) > 0 ? "~" : "s";

  blit(
    grid,
    [" /\\_/\\ ", "( -.- )", inhale ? " > ^ < " : "  >^<  "],
    8,
    2
  );
  put(grid, 15, 4, tail);
  put(grid, 16, 4, "~");

  // floating z's drifting up and to the right
  for (let k = 0; k < 3; k++) {
    const p = (time * 0.35 + k / 3) % 1;
    if (p > 0.92) continue;
    put(grid, 16 + Math.round(p * 6), 2 - Math.floor(p * 3), p < 0.5 ? "z" : "Z");
  }

  return gridToString(grid);
}

/* -------------------------------------------------------------------------- */
/*  NEW: Rain cloud — a little face with drifting drops                        */
/* -------------------------------------------------------------------------- */

function renderRainCloud(time: number): string {
  const grid = blankGrid();
  const left = 7 + Math.round(Math.sin(time * 0.6) * 3);
  const blink = Math.sin(time * 1.3) > 0.93;

  blit(
    grid,
    [
      "  .-~~~-.  ",
      blink ? " ( - u - ) " : " ( ^ u ^ ) ",
      " '-.___.-' ",
    ],
    left,
    0
  );

  for (let i = 0; i < 7; i++) {
    const speed = 0.9 + hash2(i, 11) * 0.9;
    const p = (time * speed * 0.7 + hash2(i, 12)) % 1;
    const y = Math.floor(p * 3);
    if (y < 2) put(grid, left + 2 + i, 3 + y, y === 0 ? "'" : ",");
  }

  return gridToString(grid);
}

function renderVariant(
  variant: NavbarAsciiVariant,
  time: number,
  scrollProgress: number
): string {
  switch (variant) {
    case "braille":
      return renderBrailleMoon(time, scrollProgress);
    case "dots":
      return renderClassicOrDots(time, scrollProgress, RAMP_DOTS, true);
    case "kyoto":
      return renderKyotoPond(time, scrollProgress);
    case "stroll":
      return renderNightCat(time, scrollProgress);
    case "saturn":
      return renderSaturn(time, scrollProgress);
    case "bounce":
      return renderBounce(time, scrollProgress);
    case "fireflies":
      return renderFireflies(time);
    case "wave":
      return renderWave(time, scrollProgress);
    case "sleepy":
      return renderSleepyCat(time);
    case "rain":
      return renderRainCloud(time);
    case "moon":
    default:
      return renderClassicOrDots(time, scrollProgress, RAMP_CLASSIC, false);
  }
}

function getTimeBasedVariant(): NavbarAsciiVariant {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 9) return "kyoto"; // dawn pond
  if (hour >= 9 && hour < 13) return "bounce"; // morning energy
  if (hour >= 13 && hour < 17) return "wave"; // calm afternoon
  if (hour >= 17 && hour < 20) return "fireflies"; // dusk glow
  if (hour >= 20 && hour < 22) return "stroll"; // evening walk
  if (hour >= 22) return "saturn"; // late evening sky
  if (hour >= 3 && hour < 5) return "sleepy"; // wee hours
  return "braille"; // midnight moon
}

export interface NavbarMoonAsciiProps {
  /** Only active and visible when navbar has contracted on scroll */
  active: boolean;
  /** Optional explicit override; defaults to a local time-of-day scene */
  variant?: NavbarAsciiVariant;
  className?: string;
}

export function NavbarMoonAscii({
  active,
  variant,
  className,
}: NavbarMoonAsciiProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scrollRef = useRef(0.2);
  const timeRef = useRef(0);
  const userSelectedRef = useRef(false);
  const initialVariant: NavbarAsciiVariant = variant ?? "braille";

  const [currentVariant, setCurrentVariant] =
    useState<NavbarAsciiVariant>(initialVariant);
  const [prevVariantProp, setPrevVariantProp] = useState<
    NavbarAsciiVariant | undefined
  >(variant);
  if (prevVariantProp !== variant) {
    setPrevVariantProp(variant);
    if (variant) {
      setCurrentVariant(variant);
    }
  }

  const [frame, setFrame] = useState<string>(() =>
    renderVariant(initialVariant, 0, 0.2)
  );

  // Hydration-safe: apply local time-of-day scene after mount when no explicit prop is passed
  useEffect(() => {
    if (variant || userSelectedRef.current) return;
    const rafId = requestAnimationFrame(() => {
      if (userSelectedRef.current) return;
      const timed = getTimeBasedVariant();
      setCurrentVariant(timed);
      setFrame(renderVariant(timed, timeRef.current, scrollRef.current));
    });
    return () => cancelAnimationFrame(rafId);
  }, [variant]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    scrollRef.current = latest;
  });

  useEffect(() => {
    if (!active || shouldReduceMotion) return undefined;

    const timer = window.setInterval(() => {
      timeRef.current += 0.085;
      setFrame(
        renderVariant(currentVariant, timeRef.current, scrollRef.current)
      );
    }, 85);

    return () => window.clearInterval(timer);
  }, [active, currentVariant, shouldReduceMotion]);

  const cycleVariant = () => {
    if (!active) return;
    userSelectedRef.current = true;
    const idx = VARIANT_ORDER.findIndex((v) => v.id === currentVariant);
    const next = VARIANT_ORDER[(idx + 1) % VARIANT_ORDER.length]!;
    setCurrentVariant(next.id);
    setFrame(renderVariant(next.id, timeRef.current, scrollRef.current));
  };

  const currentLabel =
    VARIANT_ORDER.find((v) => v.id === currentVariant)?.label ?? "ASCII";

  return (
    <motion.button
      type="button"
      onClick={cycleVariant}
      aria-label={active ? `ASCII animation: ${currentLabel}` : undefined}
      tabIndex={active ? 0 : -1}
      initial={false}
      animate={
        active
          ? { opacity: 1, scale: 1, y: 0 }
          : { opacity: 0, scale: 0.92, y: -4 }
      }
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: active ? "auto" : "none" }}
      className={cn(
        "relative hidden min-[520px]:flex items-center justify-center select-none rounded-lg px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        active
          ? "cursor-pointer hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
          : "",
        className
      )}
    >
      <pre className="m-0 font-mono text-[6.5px] leading-[7px] tracking-[0.06em] text-zinc-800/85 dark:text-zinc-100/90 whitespace-pre [mask-image:linear-gradient(to_right,transparent_0%,black_15%,black_85%,transparent_100%)]">
        {frame}
      </pre>
    </motion.button>
  );
}
"use client";

import React from "react";
import GlassSurfaceImpl from "./glass-surface-impl";

export type GlassChannel = "R" | "G" | "B" | "A";
export type GlassRenderer = "auto" | "webgl" | "mirror";

export interface GlassSurfaceProps {
  children?: React.ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: GlassChannel;
  yChannel?: GlassChannel;
  mixBlendMode?: React.CSSProperties["mixBlendMode"] | string;
  refraction?: boolean;
  renderer?: GlassRenderer;
  backdrop?: Element | React.RefObject<Element | null> | null;
  shape?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function GlassSurface(props: GlassSurfaceProps) {
  return <GlassSurfaceImpl {...props} />;
}

export default GlassSurface;

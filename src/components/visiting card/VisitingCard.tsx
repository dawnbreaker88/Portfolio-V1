"use client";

import './tokens.css'
import './index.css'
import { Scene, type SceneProps } from './components/Scene'

export type VisitingCardProps = SceneProps

/**
 * Self-contained interactive visiting card component for embedding in a portfolio Contact section.
 * Sizes itself to its parent container via ResizeObserver and defaults to a transparent background.
 */
export function VisitingCard({ transparent = true, standalone = false, ...props }: VisitingCardProps) {
  return <Scene transparent={transparent} standalone={standalone} {...props} />
}

export default VisitingCard

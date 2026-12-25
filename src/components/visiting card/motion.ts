// Every number that decides how something moves. Open the page with ?debug=1 to change them live.

export interface Spring {
  stiffness: number
  damping: number
  mass: number
}

export const springs = {
  /** Anything under your finger, or just let go of. */
  hand: { stiffness: 180, damping: 22, mass: 1 },
  /** The journey between the pocket and the middle of the screen. */
  travel: { stiffness: 62, damping: 16, mass: 1 },
  /** Dropping the last stretch into the pocket. Cushioned settle without a harsh snap. */
  home: { stiffness: 150, damping: 23, mass: 1 },
  /** Turning the card over. */
  turn: { stiffness: 110, damping: 15.5, mass: 1 },
  /** Following the pointer or the phone. */
  tilt: { stiffness: 120, damping: 20, mass: 1 },
  /** The wallet squeezing under a finger, and its lip springing back. */
  press: { stiffness: 420, damping: 34, mass: 1 },
  /** The small lift that invites a first touch. */
  nudge: { stiffness: 90, damping: 12, mass: 1 },
} satisfies Record<string, Spring>

export const pull = {
  /** Let go past this share of the way out of the pocket and it opens. The card follows exactly up to here, then resists. */
  threshold: 0.4,
  /** px/s. Faster than this and direction decides, not distance. */
  flick: 520,
  /** Movement below this is a tap. */
  slop: 4,
  /** px/s. A wild throw is capped here so the card never lands past the glass. */
  maxSpeed: 1500,
  /** How far the card comes towards you per px once it is clear and you keep pulling. */
  inHand: 0.6,
  /** How much of a downward pull on the open card already sends it home. */
  letGo: 0.6,
  /** px. The last stretch into the pocket, where home takes over from travel. */
  homeFrom: 90,
}

export const lean = {
  /** Degrees each way, from pointer, touch or gyroscope. */
  tilt: 8,
  /** Degrees of turn from sideways movement, in the pocket and in the hand. */
  inPocket: 1.5,
  inHand: 4,
  /** Degrees the pocket leans out while the card slides through it. */
  pocket: 3,
}

export const small = {
  /** Finger down on the wallet: squeeze (share of its size) and card rise (px). */
  squeeze: 0.01,
  rise: 4,
  /** The invitation: px, and seconds between lifts. */
  nudge: 6,
  every: 4,
  /** Breathing while it is out: px up and down, and seconds for one breath. */
  breath: 3,
  breathTime: 7,
  /** Turning over: how far the card lifts (px) and grows. */
  turnLift: 12,
  turnGrow: 0.045,
}

export const time = {
  arrival: 1.2,
  arrivalAgain: 0.5,
  signature: 1.4,
  /** How far through the signature the text starts, and the gap between lines. */
  textFrom: 0.75,
  textGap: 0.07,
  text: 0.42,
  stamp: 0.18,
  hairline: 0.18,
  /** Holding the signature this long rewrites it. */
  hold: 1,
  fade: 0.15,
}

/** For everything that runs at a set speed. */
export const ease: [number, number, number, number] = [0.2, 0.7, 0.1, 1]

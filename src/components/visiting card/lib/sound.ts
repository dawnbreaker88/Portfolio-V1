// Sound effects disabled for visiting card.
export const soundState: {
  on: () => boolean
  set: (v: boolean) => void
  subscribe: (l: () => void) => () => void
} = {
  on: () => false,
  set: () => {},
  subscribe: () => () => {},
}

export const sound: {
  unlock: () => void
  ready: () => boolean
  friction: (speed: number, depth: number) => void
  release: () => void
  land: (force: number) => void
  flick: () => void
  stopFriction: (fade?: number) => void
} = {
  unlock: () => {},
  ready: () => false,
  friction: () => {},
  release: () => {},
  land: () => {},
  flick: () => {},
  stopFriction: () => {},
}

export const buzz: (ms: number) => void = () => {}

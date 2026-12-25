// Gyroscope and shake. Both need a tap on iPhone, both have their own permission, both can be refused.
type PermissionCtor = { requestPermission?: () => Promise<'granted' | 'denied' | 'default'> }

let on = false
const listeners = new Set<() => void>()
let aim: ((x: number, y: number) => void) | null = null
let shake: (() => void) | null = null

export const isAppleTouch = () =>
  typeof navigator !== 'undefined' && /iPhone|iPad|iPod/.test(navigator.userAgent)

export const tiltState = {
  on: () => on,
  subscribe: (l: () => void) => (listeners.add(l), () => void listeners.delete(l)),
  /** Call from a tap. Returns whether the phone agreed. */
  async request(): Promise<boolean> {
    const O = DeviceOrientationEvent as unknown as PermissionCtor
    const M = DeviceMotionEvent as unknown as PermissionCtor
    // Both have to be asked for before either is awaited, or Safari drops the second.
    const asks = [O?.requestPermission?.(), M?.requestPermission?.()].map((p) => Promise.resolve(p).catch(() => 'denied' as const))
    const [a, b] = await Promise.all(asks)
    if (a !== 'granted' && b !== 'granted') return false
    on = true
    listeners.forEach((l) => l())
    return true
  },
  start(handlers: { aim: (x: number, y: number) => void; shake: () => void }) {
    aim = handlers.aim
    shake = handlers.shake
    window.addEventListener('deviceorientation', orient)
    window.addEventListener('devicemotion', motion)
  },
  stop() {
    window.removeEventListener('deviceorientation', orient)
    window.removeEventListener('devicemotion', motion)
  },
}

function orient(e: DeviceOrientationEvent) {
  if (!on || !aim || e.gamma == null || e.beta == null) return
  // Calibrated against holding the phone up: 45 to 60 degrees of beta is straight ahead.
  aim(e.gamma / 30, (e.beta - 52) / 30)
}

let lastShake = 0
function motion(e: DeviceMotionEvent) {
  if (!on || !shake) return
  const a = e.accelerationIncludingGravity
  if (!a || a.x == null || a.y == null || a.z == null) return
  const force = Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z) - 9.8 * 1.6
  const now = performance.now()
  if (force > 18 && now - lastShake > 1200) {
    lastShake = now
    shake()
  }
}

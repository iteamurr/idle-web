let _seed = Date.now() >>> 0

export function seedPrng(s) {
  _seed = s >>> 0
}
export function getPrngSeed() {
  return _seed
}

export function prng() {
  _seed = (_seed + 0x6d2b79f5) >>> 0
  let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

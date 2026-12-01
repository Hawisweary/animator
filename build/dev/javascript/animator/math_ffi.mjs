// The trigonometry that circles and arcs need. gleam/float has no sin or cos,
// so these hand JavaScript's Math straight through. Both take radians.

export function cos(radians) {
  return Math.cos(radians);
}

export function sin(radians) {
  return Math.sin(radians);
}

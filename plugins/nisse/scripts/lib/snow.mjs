// A strip of snow that drifts one column per tick. Each column's state is
// decided by a hash of (column + tick), so the pattern scrolls as the tick
// advances. No Node imports, so both the status line (a real tick of seconds)
// and the mod (a tick of gifts packed) can use it.
export function snowfall(width, tick) {
  const columns = []
  for (let i = 0; i < width; i++) {
    const n = (Math.imul(i + tick, 2654435761) >>> 16) % 100
    columns.push(n < 4 ? 'flake' : n < 9 ? 'dot' : 'empty')
  }
  return columns
}

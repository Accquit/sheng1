// Euclidean distance between two points
export const dist = (a, b) => Math.sqrt((a.x-b.x)**2 + (a.y-b.y)**2)

// Clamp a value between min and max
export const clamp = (val, min, max) => Math.max(min, Math.min(max, val))

// Resample a stroke to n evenly-spaced points
export function resample(points, n = 32) {
  if (points.length < 2) return points
  const total = points.reduce((s, p, i) => i === 0 ? 0 : s + dist(points[i-1], p), 0)
  if (total === 0) return points
  const step = total / (n - 1)
  const out = [points[0]]
  let accum = 0, i = 1
  while (out.length < n && i < points.length) {
    const d = dist(points[i-1], points[i])
    if (accum + d >= step) {
      const t = (step - accum) / d
      const newPoint = {
        x: points[i-1].x + t * (points[i].x - points[i-1].x),
        y: points[i-1].y + t * (points[i].y - points[i-1].y),
      }
      out.push(newPoint)
      // Restart measurement from the interpolated point so the next
      // segment begins exactly where we left off, not at points[i-1].
      points = [newPoint, ...points.slice(i)]
      accum = 0
      i = 1
    } else {
      accum += d; i++
    }
  }
  while (out.length < n) out.push(points[points.length - 1])
  return out
}

// Direction vector of a stroke (start to end, normalized)
export function strokeDirection(points) {
  if (!points || points.length === 0) return {x:0, y:0}
  const s = points[0], e = points[points.length-1]
  const d = dist(s, e)
  if (d < 0.001) return {x:0,y:0}
  return {x:(e.x-s.x)/d, y:(e.y-s.y)/d}
}

/**
 * Return the approximate midpoint of a stroke by interpolating the resampled
 * path at the median index. Useful for placing direction arrows on the canvas.
 */
export function getStrokeMidpoint(points) {
  if (!points || points.length === 0) return { x: 0, y: 0 }
  const mid = Math.floor(points.length / 2)
  return { x: points[mid].x, y: points[mid].y }
}

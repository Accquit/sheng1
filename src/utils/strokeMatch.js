import { resample, strokeDirection, dist } from "./geometry"

/**
 * Convert HanziWriter stroke.points ([{x,y},...] or [[x,y],...]) in 0–900 space
 * to pixel-space {x,y} points on a canvas of `canvasSize` px.
 *
 * stroke.points are already in screen orientation (Y=0 at top) — no flip needed.
 * HanziWriter renders with a small padding; we replicate it so points align.
 */
export function mediansToPoints(points, canvasSize = 260) {
  if (!points?.length) return []
  const padding = Math.floor(canvasSize * 0.06)
  const inner   = canvasSize - padding * 2
  const scale   = inner / 900

  return points.map(p => {
    const x = Array.isArray(p) ? p[0] : p.x
    const y = Array.isArray(p) ? p[1] : p.y
    return {
      x: padding + x * scale,
      y: padding + (900 - y) * scale, // flip Y: HanziWriter renders Y=0 at bottom
    }
  })
}

/**
 * Center and scale a stroke to a unit bounding box.
 * - Centering removes placement bias (where on canvas the user drew).
 * - Scaling removes size bias (a small correct stroke vs a large correct stroke).
 * After normalization, avgDist is in [-1, 1] space so tolerance is canvas-independent.
 */
function normalizeStroke(points) {
  // Center
  const cx = points.reduce((s, p) => s + p.x, 0) / points.length
  const cy = points.reduce((s, p) => s + p.y, 0) / points.length
  const centered = points.map(p => ({ x: p.x - cx, y: p.y - cy }))

  // Scale to unit bounding box
  const maxExtent = Math.max(
    ...centered.map(p => Math.abs(p.x)),
    ...centered.map(p => Math.abs(p.y))
  )
  if (maxExtent === 0) return centered
  return centered.map(p => ({ x: p.x / maxExtent, y: p.y / maxExtent }))
}

/**
 * Score a single user stroke against the reference median.
 * Both are arrays of {x, y} in the same screen-space.
 * Returns { position, direction, reversed, score } all 0–1.
 */
export function scoreStroke(userStroke, correctPoints, canvasSize = 260) {
  if (!userStroke?.length || !correctPoints?.length) {
    return { position: 0, direction: 0, reversed: false, score: 0 }
  }

  const u = resample(userStroke,   32)
  const c = resample(correctPoints, 32)
  console.log("u length:", u.length, "first:", u[0], "last:", u[u.length-1])
  console.log("c length:", c.length, "first:", c[0], "last:", c[c.length-1])

  // Normalize both strokes (center + scale to unit bounding box).
  // This removes both placement and size bias — only shape matters.
  const uN = normalizeStroke(u)
  const cN = normalizeStroke(c)

  // Position score: avgDist in normalized [-1,1] space; tolerance is 0.3
  const avgDist = uN.reduce((sum, p, i) => sum + dist(p, cN[i]), 0) / 32
  const posSc   = Math.max(0, 1 - avgDist / 0.3)

  // Direction score: cosine similarity of overall stroke direction
  const du  = strokeDirection(u)
  const dc  = strokeDirection(c)
  const dot = du.x * dc.x + du.y * dc.y // [-1, 1]
  const dirSc = (dot + 1) / 2            // [0, 1]

  return {
    position:  posSc,
    direction: dirSc,
    reversed:  dot < -0.4,
    // Direction weighted higher — that's what beginners get wrong.
    // Shape accuracy is secondary once direction is correct.
    score:     posSc * 0.4 + dirSc * 0.6,
  }
}

/**
 * Score all strokes in an attempt.
 * correctMedians: array of [[x,y],...] median arrays (from getStrokes()).
 * userStrokes:    array of [{x,y},...] drawn stroke arrays.
 */
export function scoreAttempt(userStrokes, correctMedians, canvasSize = 260) {
  if (!correctMedians?.length) {
    return { countOk: false, strokes: [], overall: 0 }
  }

  const results = correctMedians.map((medians, i) => {
    const correctPts = mediansToPoints(medians, canvasSize)
    if (!userStrokes?.[i]) return { score: 0, missing: true, reversed: false }
    return scoreStroke(userStrokes[i], correctPts, canvasSize)
  })

  const overall = results.reduce((sum, r) => sum + r.score, 0) / results.length

  return {
    countOk: userStrokes?.length === correctMedians.length,
    strokes: results,
    overall,
  }
}

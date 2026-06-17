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
 * Translate a stroke so its centroid sits at (0,0).
 * This makes position scoring independent of where on the canvas
 * the user placed their stroke — only shape and direction matter.
 */
function centerStroke(points) {
  const cx = points.reduce((s, p) => s + p.x, 0) / points.length
  const cy = points.reduce((s, p) => s + p.y, 0) / points.length
  return points.map(p => ({ x: p.x - cx, y: p.y - cy }))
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

  // Center both strokes before comparing shape — removes placement bias.
  // A stroke drawn in the correct shape but wrong canvas position still scores well.
  const uC = centerStroke(u)
  const cC = centerStroke(c)

  // Position score: average point-to-point distance on centered strokes, normalised
  const avgDist = uC.reduce((sum, p, i) => sum + dist(p, cC[i]), 0) / 32
  const posSc   = Math.max(0, 1 - avgDist / (canvasSize * 0.20))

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

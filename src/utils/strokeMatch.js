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
    // handle both [[x,y],...] and [{x,y},...] formats
    const x = Array.isArray(p) ? p[0] : p.x
    const y = Array.isArray(p) ? p[1] : p.y
    return {
      x: padding + x * scale,
      y: padding + y * scale, // no Y-flip — already screen orientation
    }
  })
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

  // Position score: average point-to-point distance, normalised
  const avgDist = u.reduce((sum, p, i) => sum + dist(p, c[i]), 0) / 32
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
    score:     posSc * 0.6 + dirSc * 0.4,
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

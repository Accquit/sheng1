import { resample, strokeDirection, dist } from "./geometry"

/**
 * Parse a HanziWriter SVG path string into screen-space {x,y} points.
 *
 * HanziWriter paths look like:
 *   "M 123 456 C 200 500 300 600 400 700 L 500 800 Z"
 *
 * Rules:
 *  - M → take the destination point
 *  - L → take the destination point
 *  - C → take only the FINAL anchor (last pair), skip both control handles
 *  - Q → take only the FINAL anchor (last pair), skip the control handle
 *  - Z → skip
 *
 * HanziWriter's Y-axis is inverted (0 = bottom). We flip it to screen space.
 */
export function parseHanziStroke(pathStr, canvasSize = 260) {
  if (!pathStr) return []
  const scale = canvasSize / 900 // HanziWriter uses a 0-900 unit square

  const points = []
  // Match each SVG command token
  const tokens = String(pathStr).match(/[MLCQZmlcqz][^MLCQZmlcqz]*/g) || []

  for (const token of tokens) {
    const cmd    = token[0].toUpperCase()
    const nums   = (token.slice(1).match(/-?\d+(\.\d+)?/g) || []).map(Number)

    if (cmd === "M" || cmd === "L") {
      if (nums.length >= 2) {
        points.push({
          x: nums[0] * scale,
          y: canvasSize - nums[1] * scale, // flip Y
        })
      }
    } else if (cmd === "C") {
      // C has 3 pairs: ctrl1, ctrl2, endpoint — take endpoint (last 2 nums)
      if (nums.length >= 6) {
        points.push({
          x: nums[nums.length - 2] * scale,
          y: canvasSize - nums[nums.length - 1] * scale,
        })
      }
    } else if (cmd === "Q") {
      // Q has 2 pairs: ctrl, endpoint — take endpoint (last 2 nums)
      if (nums.length >= 4) {
        points.push({
          x: nums[nums.length - 2] * scale,
          y: canvasSize - nums[nums.length - 1] * scale,
        })
      }
    }
    // Z — no points to add
  }

  return points
}

/**
 * Score a single user stroke against the reference stroke.
 * Returns { position, direction, reversed, score } all 0–1.
 */
export function scoreStroke(userStroke, correctStroke, canvasSize = 260) {
  if (!userStroke?.length || !correctStroke?.length) {
    return { position: 0, direction: 0, reversed: false, score: 0 }
  }

  const u = resample(userStroke, 32)
  const c = resample(correctStroke, 32)

  // Position score: average point-to-point distance, normalised to canvas size
  const avgDist = u.reduce((sum, p, i) => sum + dist(p, c[i]), 0) / 32
  const posSc   = Math.max(0, 1 - avgDist / (canvasSize * 0.18))

  // Direction score: cosine similarity of the start→end vectors
  const du  = strokeDirection(u)
  const dc  = strokeDirection(c)
  const dot = du.x * dc.x + du.y * dc.y // range [-1, 1]
  const dirSc = (dot + 1) / 2            // normalised to [0, 1]

  return {
    position:  posSc,
    direction: dirSc,
    reversed:  dot < -0.4,
    score:     posSc * 0.6 + dirSc * 0.4,
  }
}

/**
 * Score all strokes in an attempt.
 * Extra user strokes beyond the correct count are ignored.
 * Missing user strokes are flagged with { missing: true, score: 0 }.
 */
export function scoreAttempt(userStrokes, correctStrokes, canvasSize) {
  if (!correctStrokes?.length) {
    return { countOk: false, strokes: [], overall: 0 }
  }

  const results = correctStrokes.map((cs, i) => {
    if (!userStrokes?.[i]) return { score: 0, missing: true, reversed: false }
    return scoreStroke(userStrokes[i], cs, canvasSize)
  })

  const overall = results.length
    ? results.reduce((sum, r) => sum + r.score, 0) / results.length
    : 0

  return {
    countOk: userStrokes?.length === correctStrokes.length,
    strokes: results,
    overall,
  }
}

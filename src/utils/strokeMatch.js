import { resample, strokeDirection, dist } from "./geometry"

// Convert HanziWriter stroke path data to {x,y} point arrays
// HanziWriter strokes are SVG path strings — parse the M and L commands
export function parseHanziStroke(pathStr, canvasSize = 360) {
  if (!pathStr) return []
  const str = String(pathStr)
  const scale = canvasSize / 1024 // HanziWriter uses 1024 unit space
  const numbers = str.match(/-?\d+(\.\d+)?/g) || []
  const points = []
  for (let i = 0; i < numbers.length; i += 2) {
    if (numbers[i] !== undefined && numbers[i+1] !== undefined) {
      points.push({
        x: Number(numbers[i]) * scale,
        y: canvasSize - Number(numbers[i+1]) * scale // flip Y axis
      })
    }
  }
  return points
}

// Score a single user stroke against correct stroke (0-1)
export function scoreStroke(userStroke, correctStroke, canvasSize = 360) {
  if (!userStroke || userStroke.length === 0 || !correctStroke || correctStroke.length === 0) {
    return { position: 0, direction: 0, reversed: false, score: 0 }
  }
  const u = resample(userStroke, 32)
  const c = resample(correctStroke, 32)

  // position score: average point distance, normalized
  const avgDist = u.reduce((s,p,i) => s + dist(p, c[i]), 0) / 32
  const posSc = Math.max(0, 1 - avgDist / (canvasSize * 0.15))

  // direction score: dot product of direction vectors
  const du = strokeDirection(u)
  const dc = strokeDirection(c)
  const dot = du.x*dc.x + du.y*dc.y // 1=same, -1=reversed
  const dirSc = (dot + 1) / 2

  return {
    position: posSc,
    direction: dirSc,
    reversed: dot < -0.5,
    score: posSc * 0.6 + dirSc * 0.4
  }
}

// Score all strokes
export function scoreAttempt(userStrokes, correctStrokes, canvasSize) {
  const countOk = userStrokes.length === correctStrokes.length
  const results = correctStrokes.map((cs, i) => {
    if (!userStrokes[i]) return { score:0, missing:true }
    return scoreStroke(userStrokes[i], cs, canvasSize)
  })
  return {
    countOk,
    strokes: results,
    overall: results.reduce((s,r) => s + r.score, 0) / results.length
  }
}

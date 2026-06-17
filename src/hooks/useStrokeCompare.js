import { useEffect, useState } from "react"
import { scoreAttempt, parseHanziStroke } from "../utils/strokeMatch"

export function useStrokeCompare(attempt) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!attempt) return setResult(null)
    // canvasSize is passed through the attempt object from PracticeCanvas
    const size = attempt.canvasSize || 260
    const correct = attempt.correctStrokes.map(s => parseHanziStroke(typeof s === 'string' ? s : s?.path, size))
    setResult(scoreAttempt(attempt.userStrokes, correct, size))
  }, [attempt])

  return result
}

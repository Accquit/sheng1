import { useEffect, useState } from "react"
import { scoreAttempt, parseHanziStroke } from "../utils/strokeMatch"

export function useStrokeCompare(attempt) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!attempt) return setResult(null)
    const correct = attempt.correctStrokes.map(s => parseHanziStroke(typeof s === 'string' ? s : s?.path, 360))
    setResult(scoreAttempt(attempt.userStrokes, correct, 360))
  }, [attempt])

  return result
}

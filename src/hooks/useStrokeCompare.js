import { useEffect, useState } from "react"
import { scoreAttempt } from "../utils/strokeMatch"

export function useStrokeCompare(attempt) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!attempt) return setResult(null)
    // attempt.correctStrokes is now an array of median arrays [[x,y],...]
    // attempt.canvasSize is the pixel size of the drawing canvas
    const size = attempt.canvasSize || 260
    setResult(scoreAttempt(attempt.userStrokes, attempt.correctStrokes, size))
  }, [attempt])

  return result
}

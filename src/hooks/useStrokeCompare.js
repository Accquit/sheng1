import { useEffect, useState } from "react"
import { scoreAttempt } from "../utils/strokeMatch"

export function useStrokeCompare(attempt) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!attempt) return setResult(null)
    console.log("[DEBUG] attempt received:", {
      userStrokes: attempt.userStrokes?.length,
      userStroke0len: attempt.userStrokes?.[0]?.length,
      correctStrokes: attempt.correctStrokes?.length,
      correctStroke0: attempt.correctStrokes?.[0],
      canvasSize: attempt.canvasSize,
    })
    const size = attempt.canvasSize || 260
    setResult(scoreAttempt(attempt.userStrokes, attempt.correctStrokes, size))
  }, [attempt])

  return result
}

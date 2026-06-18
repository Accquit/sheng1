import { useRef, useEffect, useState, useCallback } from "react"

export function useCanvas(canvasRef) {
  const drawing = useRef(false)
  const current = useRef([])       // points of current stroke in progress
  const [strokes, setStrokes] = useState([]) // all completed strokes
  const strokesRef = useRef([])    // ref to bypass stale closures in handlers

  useEffect(() => {
    // canvasRef.current may be null on first render if the canvas hasn't
    // mounted yet (e.g. rendered conditionally). Re-run whenever the ref
    // value changes by depending on a stable check: run every render but
    // bail out immediately if canvas isn't ready.
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    ctx.strokeStyle = "#C0392B"
    ctx.lineWidth   = 18 // Thick brush to fill the ghost marks neatly
    ctx.lineCap     = "round"
    ctx.lineJoin    = "round"

    const getPos = (e) => {
      const r   = canvas.getBoundingClientRect()
      const src = e.touches ? e.touches[0] : e
      return { x: src.clientX - r.left, y: src.clientY - r.top }
    }

    const onStart = (e) => {
      e.preventDefault()
      drawing.current = true
      current.current = [getPos(e)]
      ctx.beginPath()
      ctx.moveTo(current.current[0].x, current.current[0].y)
    }

    const onMove = (e) => {
      if (!drawing.current) return
      e.preventDefault()
      const p = getPos(e)
      current.current.push(p)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }

    const onEnd = () => {
      if (!drawing.current) return
      drawing.current = false
      if (current.current.length > 1) {           // ignore single-point taps
        const newStrokes = [...strokesRef.current, [...current.current]]
        strokesRef.current = newStrokes
        setStrokes(newStrokes)
      }
      current.current = []
      
      // Instantly clear the messy red line from the screen.
      // We saved the data in strokesRef, but visually we want it gone
      // so we can show the perfect HanziWriter stroke instead.
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    canvas.addEventListener("mousedown",  onStart)
    canvas.addEventListener("mousemove",  onMove)
    canvas.addEventListener("mouseup",    onEnd)
    canvas.addEventListener("mouseleave", onEnd)   // end stroke if cursor leaves canvas
    canvas.addEventListener("touchstart", onStart, { passive: false })
    canvas.addEventListener("touchmove",  onMove,  { passive: false })
    canvas.addEventListener("touchend",   onEnd)

    return () => {
      canvas.removeEventListener("mousedown",  onStart)
      canvas.removeEventListener("mousemove",  onMove)
      canvas.removeEventListener("mouseup",    onEnd)
      canvas.removeEventListener("mouseleave", onEnd)
      canvas.removeEventListener("touchstart", onStart)
      canvas.removeEventListener("touchmove",  onMove)
      canvas.removeEventListener("touchend",   onEnd)
    }
  }, []) // Attach once on mount. canvasRef is a mutable ref, not reactive —
         // [] is safe because char is always defined on first render.

  const clear = useCallback(() => {
    const canvas = canvasRef.current
    if (canvas) {
      canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height)
    }
    strokesRef.current = []
    setStrokes([])
  }, [])

  return { strokes, strokesRef, clear }
}

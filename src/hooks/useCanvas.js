import { useRef, useEffect, useState, useCallback } from "react"

export function useCanvas(canvasRef) {
  const drawing = useRef(false)
  const current = useRef([]) // points of current stroke
  const [strokes, setStrokes] = useState([]) // completed strokes

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    ctx.strokeStyle = "#C0392B"
    ctx.lineWidth = 3
    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect()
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
      setStrokes(s => [...s, [...current.current]])
      current.current = []
    }

    canvas.addEventListener("mousedown", onStart)
    canvas.addEventListener("mousemove", onMove)
    canvas.addEventListener("mouseup", onEnd)
    canvas.addEventListener("touchstart", onStart, {passive:false})
    canvas.addEventListener("touchmove", onMove, {passive:false})
    canvas.addEventListener("touchend", onEnd)

    return () => {
      canvas.removeEventListener("mousedown", onStart)
      canvas.removeEventListener("mousemove", onMove)
      canvas.removeEventListener("mouseup", onEnd)
      canvas.removeEventListener("touchstart", onStart)
      canvas.removeEventListener("touchmove", onMove)
      canvas.removeEventListener("touchend", onEnd)
    }
  }, [])

  const clear = useCallback(() => {
    const canvas = canvasRef.current
    if (canvas) {
      canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height)
    }
    setStrokes([])
  }, [])

  return { strokes, clear }
}

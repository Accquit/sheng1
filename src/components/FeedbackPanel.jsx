import { useRef, useEffect } from "react"
import { useStrokeCompare } from "../hooks/useStrokeCompare"
import { parseHanziStroke } from "../utils/strokeMatch"

export default function FeedbackPanel({ attempt, char }) {
  const result = useStrokeCompare(attempt)
  const overlayRef = useRef(null)
  
  const SIZE = window.innerWidth < 600 ? 280 : 360

  useEffect(() => {
    if (!result || !overlayRef.current) return
    const ctx = overlayRef.current.getContext("2d")
    ctx.clearRect(0, 0, SIZE, SIZE)

    const correctPaths = attempt.correctStrokes.map(s => parseHanziStroke(typeof s === 'string' ? s : s?.path, SIZE))

    // layer 1: correct strokes (black)
    drawStrokes(ctx, correctPaths, "#1A1A1A", 1.0, 2.5)
    
    // layer 2: user strokes (red, 70% opacity)
    drawStrokes(ctx, attempt.userStrokes, "#C0392B", 0.7, 2.5)
  }, [result])

  if (!attempt) return (
    <div style={{padding:"var(--s5)",color:"var(--text-3)",fontSize:13}}>
      Draw the character and press Check.
    </div>
  )

  return (
    <div style={{padding:"var(--s4)"}}>
      <canvas ref={overlayRef} width={SIZE} height={SIZE} style={{
        border:"1px solid var(--border)",
        borderRadius:"var(--r-sm)",
        display:"block",
        marginBottom:"var(--s4)"
      }} />
      {result?.strokes?.map((s, i) => (
        <StrokeRow key={i} index={i+1} result={s} />
      ))}
    </div>
  )
}

function StrokeRow({ index, result }) {
  const ok = result.score > 0.65
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:"var(--s3)", padding:"var(--s2) 0",
      borderBottom:"1px solid var(--border)", fontSize:13
    }}>
      <span style={{color: ok ? "var(--stroke-overlap)" : "var(--stroke-user)"}}>
        {ok ? "✓" : "✗"}
      </span>
      <span style={{color:"var(--text-2)"}}>Stroke {index}</span>
      {result.reversed && <span style={{color:"var(--text-3)",fontSize:11}}>direction reversed</span>}
      {result.missing && <span style={{color:"var(--text-3)",fontSize:11}}>missing</span>}
    </div>
  )
}

function drawStrokes(ctx, paths, color, alpha, width) {
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = "round"
  paths.forEach(pts => {
    if (!pts) return
    ctx.beginPath()
    pts.forEach((p,i) => i===0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y))
    ctx.stroke()
  })
  ctx.globalAlpha = 1
}
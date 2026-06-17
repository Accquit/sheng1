import { useRef, useEffect } from "react"
import { useStrokeCompare } from "../hooks/useStrokeCompare"
import { parseHanziStroke } from "../utils/strokeMatch"

// Overlay canvas fits inside the 280px right panel with padding
const OVERLAY = 220

export default function FeedbackPanel({ attempt, char }) {
  const result     = useStrokeCompare(attempt)
  const overlayRef = useRef(null)

  useEffect(() => {
    if (!result || !overlayRef.current) return
    const ctx = overlayRef.current.getContext("2d")
    ctx.clearRect(0, 0, OVERLAY, OVERLAY)

    const correctPaths = attempt.correctStrokes.map(s =>
      parseHanziStroke(typeof s === "string" ? s : s?.path, OVERLAY)
    )

    // layer 1: correct strokes (black)
    drawStrokes(ctx, correctPaths, "#1A1A1A", 1.0, 2)
    // layer 2: user strokes (red, 70% opacity)
    drawStrokes(ctx, attempt.userStrokes, "#C0392B", 0.7, 2, OVERLAY)
  }, [result])

  if (!attempt) return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      height: "100%", padding: "var(--s5)",
      color: "var(--text-3)", fontSize: 12, textAlign: "center", lineHeight: 1.6
    }}>
      Draw the character and press Check to see feedback.
    </div>
  )

  return (
    <div style={{ padding: "var(--s4)", display: "flex", flexDirection: "column", gap: "var(--s3)" }}>
      <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: "var(--s1)" }}>Comparison</div>

      <canvas
        ref={overlayRef}
        width={OVERLAY} height={OVERLAY}
        style={{
          border: "1px solid var(--border)",
          borderRadius: "var(--r-sm)",
          display: "block",
          background: "var(--canvas-bg)",
          width: "100%",
          maxWidth: OVERLAY,
        }}
      />

      <div style={{ marginTop: "var(--s2)" }}>
        <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: "var(--s2)" }}>
          Per stroke
        </div>
        {result?.strokes?.map((s, i) => (
          <StrokeRow key={i} index={i + 1} result={s} />
        ))}
      </div>
    </div>
  )
}

function StrokeRow({ index, result }) {
  const ok = result.score > 0.65
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "var(--s2)",
      padding: "5px 0", borderBottom: "1px solid var(--border)", fontSize: 12
    }}>
      <span style={{
        color: ok ? "var(--stroke-overlap)" : "var(--stroke-user)",
        fontWeight: 500, minWidth: 14
      }}>
        {ok ? "✓" : "✗"}
      </span>
      <span style={{ color: "var(--text-2)", flex: 1 }}>Stroke {index}</span>
      {result.reversed && (
        <span style={{ color: "var(--text-3)", fontSize: 10 }}>reversed</span>
      )}
      {result.missing && (
        <span style={{ color: "var(--text-3)", fontSize: 10 }}>missing</span>
      )}
    </div>
  )
}

function drawStrokes(ctx, paths, color, alpha, width, canvasSize) {
  // If paths are raw user strokes (arrays of {x,y}), scale them to OVERLAY
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineWidth   = width
  ctx.lineCap     = "round"
  ctx.lineJoin    = "round"
  const scale = canvasSize ? OVERLAY / canvasSize : 1
  paths.forEach(pts => {
    if (!pts || pts.length === 0) return
    ctx.beginPath()
    pts.forEach((p, i) => {
      const x = p.x * scale
      const y = p.y * scale
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
  })
  ctx.globalAlpha = 1
}
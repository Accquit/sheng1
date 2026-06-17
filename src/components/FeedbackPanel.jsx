import { useRef, useEffect } from "react"
import { useStrokeCompare } from "../hooks/useStrokeCompare"
import { mediansToPoints } from "../utils/strokeMatch"

const OVERLAY = 220 // px — fits in the 280px right column with padding

export default function FeedbackPanel({ attempt }) {
  const result     = useStrokeCompare(attempt)
  const overlayRef = useRef(null)

  useEffect(() => {
    if (!overlayRef.current) return
    const ctx = overlayRef.current.getContext("2d")
    ctx.clearRect(0, 0, OVERLAY, OVERLAY)

    if (!result || !attempt) return

    const canvasSize = attempt.canvasSize || 260

    // Convert medians → screen points, then scale to the overlay canvas
    const correctPaths = attempt.correctStrokes.map(medians =>
      mediansToPoints(medians, OVERLAY)
    )

    // Scale user strokes from drawing canvas size → overlay size
    const scale = OVERLAY / canvasSize
    const userPaths = attempt.userStrokes.map(stroke =>
      stroke.map(p => ({ x: p.x * scale, y: p.y * scale }))
    )

    // Layer 1: correct strokes — black
    drawStrokes(ctx, correctPaths, "#1A1A1A", 1.0, 2)
    // Layer 2: user strokes — red at 70% opacity
    drawStrokes(ctx, userPaths, "#C0392B", 0.7, 2)
  }, [result, attempt])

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
      <div style={{ fontSize: 11, color: "var(--text-3)" }}>Comparison</div>

      <canvas
        ref={overlayRef}
        width={OVERLAY} height={OVERLAY}
        style={{
          border: "1px solid var(--border)",
          borderRadius: "var(--r-sm)",
          display: "block",
          background: "var(--canvas-bg)",
          width: OVERLAY,
          height: OVERLAY,
        }}
      />

      <div>
        <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: "var(--s2)" }}>
          Per stroke
        </div>
        {result?.strokes?.map((s, i) => (
          <StrokeRow key={i} index={i + 1} result={s} />
        ))}
        {result && !result.countOk && (
          <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: "var(--s2)" }}>
            Expected {attempt.correctStrokes.length} stroke{attempt.correctStrokes.length !== 1 ? "s" : ""},
            got {attempt.userStrokes.length}.
          </div>
        )}
      </div>
    </div>
  )
}

function StrokeRow({ index, result }) {
  const ok = result.score > 0.55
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

function drawStrokes(ctx, paths, color, alpha, width) {
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineWidth   = width
  ctx.lineCap     = "round"
  ctx.lineJoin    = "round"
  paths.forEach(pts => {
    if (!pts?.length) return
    ctx.beginPath()
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))
    ctx.stroke()
  })
  ctx.globalAlpha = 1
}
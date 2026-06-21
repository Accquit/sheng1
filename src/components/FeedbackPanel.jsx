import { useRef, useEffect } from "react"
import { useStrokeCompare } from "../hooks/useStrokeCompare"
import { mediansToPoints } from "../utils/strokeMatch"

const OVERLAY = 220

export default function FeedbackPanel({ attempt }) {
  const result     = useStrokeCompare(attempt)
  const overlayRef = useRef(null)

  // Redraw whenever result or attempt changes — fixed-size deps array
  useEffect(() => {
    const canvas = overlayRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    ctx.clearRect(0, 0, OVERLAY, OVERLAY)

    // Only draw when we have both a scored result and attempt data
    if (!result || !attempt?.userStrokes) return

    const canvasSize = attempt.canvasSize || 260

    // Reference strokes (black) — from HanziWriter medians → screen pts → overlay scale
    const correctPaths = (attempt.correctStrokes || []).map(points =>
      mediansToPoints(points, OVERLAY)
    )

    // User strokes (red) — scale from drawing canvas coords to overlay coords
    const ratio      = OVERLAY / canvasSize
    const userPaths  = (attempt.userStrokes || []).map(stroke =>
      stroke.map(p => ({ x: p.x * ratio, y: p.y * ratio }))
    )

    drawStrokes(ctx, correctPaths, "#1A1A1A", 1.0, 2.5)
    drawStrokes(ctx, userPaths,    "#C0392B", 0.85, 2.5)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, attempt]) // both are stable object refs; size never changes

  if (!attempt) {
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        height: "100%", padding: "var(--s5)",
        color: "var(--text-3)", fontSize: 12, textAlign: "center", lineHeight: 1.8
      }}>
        Draw the character<br />and press Check.
      </div>
    )
  }

  return (
    <div style={{ padding: "var(--s4)", display: "flex", flexDirection: "column", gap: "var(--s3)" }}>
      <div style={{ fontSize: 11, color: "var(--text-3)" }}>Comparison</div>

      <canvas
        ref={overlayRef}
        width={OVERLAY}
        height={OVERLAY}
        style={{
          border: "1px solid var(--border)",
          borderRadius: "var(--r-sm)",
          display: "block",
          background: "var(--canvas-bg)",
        }}
      />

      {result && (
        <OverallScore overall={result.overall} />
      )}

      <div>
        <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: "var(--s2)" }}>
          Per stroke
        </div>
        {result?.strokes?.map((s, i) => (
          <StrokeRow key={i} index={i + 1} result={s} />
        ))}
        {result && !result.countOk && (
          <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: "var(--s2)" }}>
            Expected {attempt.correctStrokes?.length}, drew {attempt.userStrokes?.length}
          </div>
        )}
      </div>
    </div>
  )
}

function grade(score) {
  if (score >= 0.9) return { label: "S", color: "#7C3AED" }
  if (score >= 0.75) return { label: "A", color: "#059669" }
  if (score >= 0.6)  return { label: "B", color: "#0284C7" }
  if (score >= 0.4)  return { label: "C", color: "#D97706" }
  return                      { label: "F", color: "#DC2626" }
}

function OverallScore({ overall }) {
  const pct = Math.round((overall ?? 0) * 100)
  const { label, color } = grade(overall ?? 0)
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "6px 10px",
      background: "var(--surface)",
      borderRadius: "var(--r-sm)",
      border: "1px solid var(--border)",
    }}>
      <span style={{ fontSize: 11, color: "var(--text-2)" }}>Overall</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)" }}>{pct}%</span>
      <span style={{ fontSize: 14, fontWeight: 700, color, minWidth: 18, textAlign: "center" }}>{label}</span>
    </div>
  )
}

function StrokeRow({ index, result }) {
  const ok = result.score > 0.60
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "var(--s2)",
      padding: "5px 0", borderBottom: "1px solid var(--border)", fontSize: 12
    }}>
      <span style={{ color: ok ? "var(--stroke-overlap)" : "var(--stroke-user)", fontWeight: 500, minWidth: 14 }}>
        {ok ? "✓" : "✗"}
      </span>
      <span style={{ color: "var(--text-2)", flex: 1 }}>Stroke {index}</span>
      {result.reversed && <span style={{ color: "var(--text-3)", fontSize: 10 }}>reversed</span>}
      {result.missing  && <span style={{ color: "var(--text-3)", fontSize: 10 }}>missing</span>}
    </div>
  )
}

function drawStrokes(ctx, paths, color, alpha, width) {
  if (!paths?.length) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineWidth   = width
  ctx.lineCap     = "round"
  ctx.lineJoin    = "round"
  for (const pts of paths) {
    if (!pts?.length) continue
    ctx.beginPath()
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
    ctx.stroke()
  }
  ctx.restore() // restores globalAlpha, strokeStyle, etc. cleanly
}
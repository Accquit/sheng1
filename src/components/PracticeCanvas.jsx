import { useRef, useEffect, useState } from "react"
import { useHanziWriter } from "../hooks/useHanziWriter"
import { useCanvas } from "../hooks/useCanvas"

function getSize() {
  // Canvas size: fit two side-by-side in the center panel + breathing room
  // Center panel ≈ viewport - 220 (left) - 280 (right) = remainder
  // We want two canvases + gap to fill that, with max 260px each
  const available = window.innerWidth - 220 - 280 - 64 // 64 = padding
  const half = Math.floor(available / 2)
  return Math.min(Math.max(half, 180), 260)
}

export default function PracticeCanvas({ char, onSubmit }) {
  const hwRef     = useRef(null)
  const canvasRef = useRef(null)
  const ghostRef  = useRef(null)
  const containerRef = useRef(null)

  const [SIZE, setSIZE] = useState(getSize)

  useEffect(() => {
    const onResize = () => setSIZE(getSize())
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  const { replay, getStrokes } = useHanziWriter(hwRef, char?.char, SIZE)
  const { strokesRef, clear }  = useCanvas(canvasRef)

  // fade + reset on character change
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.style.transition = "opacity 0.15s"
    el.style.opacity = 0
    const t = setTimeout(() => {
      clear()
      onSubmit(null)
      el.style.opacity = 1
    }, 150)
    return () => clearTimeout(t)
  }, [char?.char])

  // draw grid + ghost guide on drawing canvas
  useEffect(() => {
    const canvas = ghostRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    ctx.clearRect(0, 0, SIZE, SIZE)

    // subtle 8px grid
    ctx.strokeStyle = "#D8D5CF"
    ctx.lineWidth = 0.5
    ctx.globalAlpha = 0.6
    for (let x = 0; x <= SIZE; x += 8) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, SIZE); ctx.stroke()
    }
    for (let y = 0; y <= SIZE; y += 8) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SIZE, y); ctx.stroke()
    }
    ctx.globalAlpha = 1
  }, [SIZE, char])

  const handleSubmit = () => {
    const currentStrokes = strokesRef.current
    if (currentStrokes.length === 0) return
    
    const correct = getStrokes()
    if (!correct || correct.length === 0) return
    
    onSubmit({ userStrokes: currentStrokes, correctStrokes: correct, char, canvasSize: SIZE })
  }

  if (!char) return null

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        padding: "var(--s4)",
        gap: "var(--s3)",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* Character header */}
      <div style={{ textAlign: "center", flexShrink: 0 }}>
        <div style={{ fontSize: 48, fontFamily: "var(--font-zh)", lineHeight: 1 }}>
          {char.char}
        </div>
        <div style={{ fontSize: 14, fontFamily: "var(--font-mono)", color: "var(--text-2)", marginTop: 4 }}>
          {char.pinyin}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-3)" }}>{char.meaning}</div>
      </div>

      {/* Labels */}
      <div style={{ display: "flex", gap: 12, width: SIZE * 2 + 12, flexShrink: 0 }}>
        <div style={{ width: SIZE, fontSize: 11, color: "var(--text-3)", textAlign: "center" }}>Reference</div>
        <div style={{ width: SIZE, fontSize: 11, color: "var(--text-3)", textAlign: "center" }}>Your turn</div>
      </div>

      {/* Side-by-side canvases */}
      <div style={{ display: "flex", gap: 12, flexShrink: 0 }}>
        {/* Reference — HanziWriter */}
        <div style={{
          width: SIZE, height: SIZE,
          border: "1px solid var(--border)",
          borderRadius: "var(--r-sm)",
          background: "var(--canvas-bg)",
          flexShrink: 0,
          overflow: "hidden",
        }}>
          <div ref={hwRef} style={{ width: SIZE, height: SIZE }} />
        </div>

        {/* Drawing canvas */}
        <div style={{
          position: "relative",
          width: SIZE, height: SIZE,
          border: "1px solid var(--border)",
          borderRadius: "var(--r-sm)",
          background: "var(--canvas-bg)",
          flexShrink: 0,
        }}>
          <canvas
            ref={ghostRef}
            width={SIZE} height={SIZE}
            style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", borderRadius: "var(--r-sm)" }}
          />
          <canvas
            ref={canvasRef}
            width={SIZE} height={SIZE}
            style={{ display: "block", background: "transparent", cursor: "crosshair", borderRadius: "var(--r-sm)", position: "relative" }}
          />
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: "var(--s3)", flexShrink: 0 }}>
        <Btn onClick={replay}>↺ Replay</Btn>
        <Btn onClick={clear}>✕ Clear</Btn>
        <Btn onClick={handleSubmit} primary>Check →</Btn>
      </div>
    </div>
  )
}

function Btn({ children, onClick, primary }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "6px 16px",
        fontSize: 12,
        fontFamily: "var(--font-sans)",
        border: "1px solid var(--border)",
        borderRadius: "var(--r-sm)",
        background: primary ? "var(--accent)" : "var(--surface)",
        color: primary ? "#FFFFFF" : "var(--text-1)",
        cursor: "pointer",
        letterSpacing: "0.02em",
      }}
    >
      {children}
    </button>
  )
}
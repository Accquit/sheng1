import { useRef, useEffect } from "react"
import { useHanziWriter } from "../hooks/useHanziWriter"
import { useCanvas } from "../hooks/useCanvas"

export default function PracticeCanvas({ char, onSubmit }) {
  const hwRef = useRef(null) 
  const canvasRef = useRef(null) 
  const ghostRef = useRef(null) 
  const containerRef = useRef(null)

  const SIZE = window.innerWidth < 600 ? 280 : 360

  useEffect(() => {
    const onResize = () => window.location.reload()
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  const { replay, getStrokes } = useHanziWriter(hwRef, char?.char)
  const { strokes, clear } = useCanvas(canvasRef)

  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.style.opacity = 0
    setTimeout(() => {
      clear()
      onSubmit(null)
      containerRef.current.style.opacity = 1
    }, 150)
    containerRef.current.style.transition = "opacity 0.15s"
  }, [char?.char])

  useEffect(() => {
    if (!ghostRef.current) return
    const ctx = ghostRef.current.getContext("2d")
    ctx.clearRect(0, 0, SIZE, SIZE)
    
    ctx.strokeStyle = "#E8E6E0"
    ctx.lineWidth = 0.5
    ctx.globalAlpha = 0.5
    for (let x = 0; x <= SIZE; x += 8) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,SIZE); ctx.stroke()
    }
    for (let y = 0; y <= SIZE; y += 8) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(SIZE,y); ctx.stroke()
    }
    ctx.globalAlpha = 1

    setTimeout(() => {
      ctx.globalAlpha = 0.06
      const svg = hwRef.current?.querySelector("svg")
      if (svg) {
        try {
          const xml = new XMLSerializer().serializeToString(svg)
          const img = new Image()
          img.onload = () => ctx.drawImage(img, 0, 0, SIZE, SIZE)
          img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml)))
        } catch(e) {}
      }
    }, 100)
  }, [char, SIZE])

  const handleSubmit = () => {
    if (strokes.length === 0) return 
    const correct = getStrokes()
    if (correct.length === 0) return 
    onSubmit({ userStrokes: strokes, correctStrokes: correct, char })
  }

  if (!char) return null

  return (
    <div ref={containerRef} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"var(--s4)",padding:"var(--s6)"}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:64,fontFamily:"var(--font-zh)",lineHeight:1}}>
          {char.char}
        </div>
        <div style={{fontSize:16,fontFamily:"var(--font-mono)",color:"var(--text-2)",marginTop:"var(--s2)"}}>
          {char.pinyin}
        </div>
        <div style={{fontSize:13,color:"var(--text-3)"}}>{char.meaning}</div>
      </div>
      
      <div style={{border:"1px solid var(--border)",borderRadius:"var(--r-sm)",background:"var(--canvas-bg)"}}>
        <div ref={hwRef} style={{width:SIZE,height:SIZE}} />
      </div>
      
      <div style={{position:"relative",border:"1px solid var(--border)",borderRadius:"var(--r-sm)"}}>
        <canvas ref={ghostRef} width={SIZE} height={SIZE} style={{position:"absolute",top:0,left:0,pointerEvents:"none"}} />
        <canvas ref={canvasRef} width={SIZE} height={SIZE} style={{display:"block",background:"transparent",cursor:"crosshair",borderRadius:"var(--r-sm)"}} />
      </div>
      
      <div style={{display:"flex",gap:"var(--s3)"}}>
        <Btn onClick={replay}>Replay</Btn>
        <Btn onClick={clear}>Clear</Btn>
        <Btn onClick={handleSubmit} primary>Check</Btn>
      </div>
    </div>
  )
}

function Btn({ children, onClick, primary }) {
  return (
    <button onClick={onClick} style={{
      padding: "var(--s2) var(--s4)", fontSize: 13, fontFamily: "var(--font-sans)",
      border: "1px solid var(--border)", borderRadius: "var(--r-sm)",
      background: primary ? "var(--accent)" : "var(--surface)",
      color: primary ? "#FFFFFF" : "var(--text-1)", cursor: "pointer",
    }}>
      {children}
    </button>
  )
}
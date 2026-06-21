import { useEffect, useRef } from "react"
import HanziWriter from "hanzi-writer"

export function useHanziWriter(containerRef, character, size = 260) {
  const writerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || !character) return

    // destroy previous instance
    if (writerRef.current) {
      containerRef.current.innerHTML = ""
    }

    writerRef.current = HanziWriter.create(
      containerRef.current,
      character,
      {
        width: size,
        height: size,
        padding: Math.floor(size * 0.06),
        showCharacter: false, // hide static char — only show animation
        showOutline: true,    // faint outline guide
        strokeColor: "#C0BCB5", // Ghost stroke color (light gray)
        outlineColor: "#F0EFEA", // Very faint background outline
        strokeAnimationSpeed: 0.8,
        delayBetweenStrokes: 400,
        onLoadCharDataError: () => {
          if (containerRef.current) {
             containerRef.current.innerHTML = `<div style="color:#AAAAAA;font-size:13px;padding:20px;text-align:center;">Could not load stroke data. Check your connection.</div>`
          }
        }
      }
    )

    // auto-play on character change
    writerRef.current.animateCharacter()

    return () => {
      containerRef.current && (containerRef.current.innerHTML = "")
    }
  }, [character, size])

  const replay = () => writerRef.current?.animateCharacter()

  // Each stroke's centerline is stored in stroke.points as [{x,y},...] in 0-900 space, Y=0 at bottom.
  // Return as [[x,y],...] arrays so downstream code works uniformly.
  const getStrokes = () => {
    const strokes = writerRef.current?._character?.strokes || []
    return strokes.map(s => (s.points || []).map(p => [p.x, p.y]))
  }

  const animateStroke = (strokeNum) => {
    writerRef.current?.animateStroke(strokeNum, {
      strokeAnimationSpeed: 2 // Make it snap in fast
    })
  }

  const hideCharacter = () => {
    writerRef.current?.hideCharacter()
  }

  const loopAnimation = () => {
    writerRef.current?.loopCharacterAnimation()
  }

  const stopAnimation = () => {
    writerRef.current?.cancelAnimation()
  }

  return { replay, getStrokes, animateStroke, hideCharacter, loopAnimation, stopAnimation }
}

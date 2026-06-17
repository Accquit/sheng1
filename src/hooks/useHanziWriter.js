import { useEffect, useRef } from "react"
import HanziWriter from "hanzi-writer"

export function useHanziWriter(containerRef, character) {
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
        width: 340,
        height: 340,
        padding: 20,
        showCharacter: false, // hide static char — only show animation
        showOutline: true,    // faint outline guide
        strokeColor: "#1A1A1A",
        outlineColor: "#E8E6E1",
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
  }, [character])

  const replay = () => writerRef.current?.animateCharacter()
  const getStrokes = () => writerRef.current?._character?.strokes || []

  return { replay, getStrokes }
}

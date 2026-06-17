import { useState } from "react"
import Layout from "./components/Layout"
import CharacterBrowser from "./components/CharacterBrowser"
import PracticeCanvas from "./components/PracticeCanvas"
import FeedbackPanel from "./components/FeedbackPanel"
import { HSK1 } from "./data/characters"

export default function App() {
  const [selected, setSelected] = useState(HSK1[0])
  const [feedback, setFeedback] = useState(null)
  const [attempt, setAttempt] = useState(null)

  return (
    <Layout
      left={<CharacterBrowser selected={selected} onSelect={setSelected} />}
      center={<PracticeCanvas char={selected} onSubmit={setAttempt} />}
      right={<FeedbackPanel attempt={attempt} char={selected} />}
    />
  )
}

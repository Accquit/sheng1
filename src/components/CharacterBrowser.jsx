import { useState } from "react"
import { searchChars } from "../data/characters"

export default function CharacterBrowser({ selected, onSelect }) {
  const [query, setQuery] = useState("")
  const results = searchChars(query)

  return (
    <div style={{display:"flex", flexDirection:"column", height:"100%"}}>
      <div style={{padding:"var(--s3)", borderBottom:"1px solid var(--border)"}}>
        <input 
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search pinyin or meaning..."
          style={{
            width:"100%", padding:"var(--s2) var(--s3)", border:"1px solid var(--border)",
            borderRadius:"var(--r-sm)", background:"var(--surface)", fontSize:13, color:"var(--text-1)",
            outline:"none"
          }} 
        />
      </div>
      <div style={{overflowY:"auto", flex:1}}>
        {results.map(c => (
          <CharRow key={c.char} c={c} active={c.char===selected?.char} onClick={()=>onSelect(c)} />
        ))}
      </div>
    </div>
  )
}

function CharRow({ c, active, onClick }) {
  return (
    <div onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:"var(--s3)", padding:"var(--s3) var(--s4)",
      cursor:"pointer", borderLeft: active ? "3px solid var(--accent)" : "3px solid transparent",
      background: active ? "var(--surface)" : "transparent"
    }}>
      <span style={{fontSize:28, fontFamily:"var(--font-zh)", lineHeight:1}}>
        {c.char}
      </span>
      <div>
        <div style={{fontSize:13, color:"var(--text-2)", fontFamily:"var(--font-mono)"}}>
          {c.pinyin}
        </div>
        <div style={{fontSize:11, color:"var(--text-3)"}}>
          {c.meaning}
        </div>
      </div>
    </div>
  )
}
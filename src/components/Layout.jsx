export default function Layout({ left, center, right }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "220px 1fr 280px",
      height: "100vh",
      background: "var(--bg)",
      fontFamily: "var(--font-sans)",
      overflow: "hidden",
    }}>
      <aside style={{borderRight:"1px solid var(--border)", overflow:"auto"}}>
        {left}
      </aside>
      <main style={{display:"flex", flexDirection:"column", overflow:"hidden"}}>
        {center}
      </main>
      <aside style={{borderLeft:"1px solid var(--border)", overflow:"auto"}}>
        {right}
      </aside>
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './picker.css'

// Seletor do harness — markup/estilo/comportamento conforme a spec do skill
// prototype (aparência fixa, não segue os tokens do projeto).
export function Picker({ names, current, onChange, onReplay, top = false }) {
  const navRef = useRef(null)
  const itemRefs = useRef([])
  const [hl, setHl] = useState({ width: 0, x: 0 })
  const [ready, setReady] = useState(false)

  const measure = () => {
    const el = itemRefs.current[current]
    if (el) setHl({ width: el.offsetWidth, x: el.offsetLeft })
  }
  useLayoutEffect(measure, [current, names.length])
  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  })
  useEffect(() => {
    // Só habilita o deslize depois do primeiro paint (load não anima)
    let a = requestAnimationFrame(() => (a = requestAnimationFrame(() => setReady(true))))
    return () => cancelAnimationFrame(a)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= names.length) onChange(n - 1)
      else if (e.key === 'ArrowRight') onChange((current + 1) % names.length)
      else if (e.key === 'ArrowLeft') onChange((current - 1 + names.length) % names.length)
      else if (e.key === 'r' || e.key === 'R') onReplay()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [current, names.length, onChange, onReplay])

  return (
    <nav ref={navRef} className="proto-picker" data-position={top ? 'top' : undefined} data-ready={ready ? '' : undefined} aria-label="Prototype variants">
      <span
        className="proto-picker-highlight"
        aria-hidden="true"
        style={{ width: hl.width, transform: `translateX(${hl.x}px)` }}
      />
      {names.map((name, i) => (
        <button
          key={name}
          ref={(el) => (itemRefs.current[i] = el)}
          className="proto-picker-item"
          data-active={i === current ? '' : undefined}
          aria-current={i === current ? 'true' : undefined}
          onClick={() => onChange(i)}
        >
          {name}
        </button>
      ))}
    </nav>
  )
}

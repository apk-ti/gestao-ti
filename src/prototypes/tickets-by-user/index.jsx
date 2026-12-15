import { useCallback, useEffect, useState } from 'react'
import { Picker } from './Picker'
import { UNASSIGNED_NAME } from '../../services/clickupClient'
import { VariantGrouped } from './VariantGrouped'
import { VariantSplit } from './VariantSplit'
import { VariantAccordion } from './VariantAccordion'

// Protótipo da aba Tickets organizada por responsável (em vez de status).
// Rota dev-only: /prototypes/tickets?v=1..3. Nada aqui é importado pelo código
// de produção.
const VARIANTS = [
  { name: 'Agrupada', Component: VariantGrouped },
  { name: 'Mestre-detalhe', Component: VariantSplit },
  { name: 'Expansível', Component: VariantAccordion },
]

function initial() {
  let saved = null
  try { saved = localStorage.getItem('tickets-variant') } catch { /* ignora */ }
  const n = parseInt(new URLSearchParams(window.location.search).get('v') || saved, 10)
  return n >= 1 && n <= VARIANTS.length ? n - 1 : 0
}

export function TicketsPrototype({ tickets: all }) {
  // Chamados sem responsável não entram na lista
  const tickets = all.filter((t) => t.assignee !== UNASSIGNED_NAME)
  const [current, setCurrent] = useState(initial)
  const [nonce, setNonce] = useState(0)

  const change = useCallback((i) => {
    setCurrent(i)
    try { localStorage.setItem('tickets-variant', String(i + 1)) } catch { /* ignora */ }
    setNonce((n) => n + 1) // re-monta a variante (animações de entrada rodam de novo)
    const url = new URL(window.location)
    url.searchParams.set('v', i + 1)
    window.history.replaceState(null, '', url)
  }, [])
  const replay = useCallback(() => setNonce((n) => n + 1), [])

  const { Component } = VARIANTS[current]

  // No mobile a barra de abas do painel ocupa o rodapé: o seletor vai pro topo
  const [top, setTop] = useState(() => window.matchMedia('(max-width: 1023px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const on = () => setTop(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  return (
    <>
      <div className="min-h-0 flex-1 lg:pb-12">
        <Component key={`${current}-${nonce}`} tickets={tickets} />
      </div>
      <Picker names={VARIANTS.map((v) => v.name)} current={current} onChange={change} onReplay={replay} top={top} />
    </>
  )
}

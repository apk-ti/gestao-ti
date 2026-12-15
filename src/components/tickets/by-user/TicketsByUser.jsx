import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Avatar, CountBadge, PriorityFlag, STATUS_META, StatusChip, ageLabel, dateLabel, groupByUser, titleOf,
} from './shared'
import { TagChip } from '../../ui/TagChip'

// Tempo que cada colaborador fica na tela no modo automático (telão)
export const ROTATE_SECONDS = 15

// Quantas passadas completas por todos antes de avisar o painel (troca de aba)
const PASSES = 2

// Barra segmentada com a contagem dentro de cada status (mesmo visual do
// gráfico "Tarefas por Responsável" do Dashboard).
function StatusSegments({ byStatus }) {
  return (
    <div className="flex h-5 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-800">
      {byStatus.map(({ key, count }) => (
        <div
          key={key}
          title={`${STATUS_META[key].label}: ${count}`}
          className="flex min-w-[1.1rem] items-center justify-center text-[0.6875rem] font-semibold text-white"
          style={{ backgroundColor: STATUS_META[key].color, flexGrow: count, flexBasis: 0 }}
        >
          {count}
        </div>
      ))}
    </div>
  )
}

export function TicketsByUser({ tickets, onComplete, onSecondsLeft }) {
  const groups = useMemo(() => groupByUser(tickets), [tickets])
  const [selected, setSelected] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)
  const [playing, setPlaying] = useState(true)
  const [slot, setSlot] = useState(0) // segundos já passados no colaborador atual (só pra exibir)
  const slotRef = useRef(0)
  const [barKey, setBarKey] = useState(0) // reinicia a barra de progresso
  const finished = useRef(false)
  const views = useRef(0) // colaboradores já exibidos por completo
  const live = useRef({})

  // Se a pessoa selecionada sumir (refresh do ClickUp), volta pra primeira
  const current = groups.find((g) => g.person.name === selected) || groups[0]
  const currentName = current?.person.name
  useEffect(() => setStatusFilter(null), [currentName])

  // Passa por um colaborador de cada vez; depois de PASSES passadas completas
  // por todos, avisa o painel para trocar de aba.
  const total = groups.length * PASSES
  live.current = { groups, currentName, total, onComplete }
  useEffect(() => {
    if (!playing || groups.length === 0) return
    const id = setInterval(() => {
      if (finished.current) return
      const { groups: g, currentName: name, total: tot, onComplete: done } = live.current
      slotRef.current += 1
      if (slotRef.current < ROTATE_SECONDS) return setSlot(slotRef.current)
      views.current += 1
      if (views.current >= tot) {
        finished.current = true // fica na tela até a aba trocar
        setSlot(ROTATE_SECONDS)
        return done?.()
      }
      slotRef.current = 0
      setSlot(0)
      setBarKey((k) => k + 1)
      const i = g.findIndex((p) => p.person.name === name)
      setSelected(g[(i + 1) % g.length].person.name)
    }, 1000)
    return () => clearInterval(id)
  }, [playing, groups.length > 0])

  // Tempo restante da aba (alimenta o cronômetro do topo)
  useEffect(() => {
    if (groups.length > 0) onSecondsLeft?.(Math.max(0, (total - views.current) * ROTATE_SECONDS - slot))
  }, [slot, total])

  if (!current) {
    return <p className="py-10 text-center text-sm text-gray-400">Nenhum ticket</p>
  }

  const visible = statusFilter ? current.tickets.filter((t) => t.displayStatus === statusFilter) : current.tickets
  const showBar = groups.length > 0

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-0 flex-col gap-3 lg:h-full lg:flex-row">
      {/* Mestre: pessoas. Mobile = faixa horizontal; desktop = coluna que ocupa a altura toda */}
      <nav
        aria-label="Responsáveis"
        className="thin-scrollbar flex shrink-0 snap-x gap-2 overflow-x-auto pb-1 lg:w-64 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 xl:w-72"
      >
        {groups.map(({ person, tickets: list, byStatus, urgent }) => {
          const active = person.name === currentName
          return (
            <button
              key={person.name}
              onClick={() => {
                setSelected(person.name)
                slotRef.current = 0
                setSlot(0)
                setBarKey((k) => k + 1)
              }}
              aria-current={active ? 'true' : undefined}
              className={`panel relative flex w-52 shrink-0 snap-start flex-col justify-center gap-2.5 overflow-hidden px-3 pb-4 pt-2.5 text-left transition-colors lg:min-h-[5.25rem] lg:w-auto lg:flex-1 lg:shrink-0 ${
                active ? '' : 'hover:bg-gray-50 dark:hover:bg-white/[0.03]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Avatar person={person} size="2rem" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-sm font-semibold text-gray-800 dark:text-gray-100" title={person.name}>
                    {person.name}
                  </span>
                  <span className="block text-[0.6875rem] text-gray-500 dark:text-gray-400">
                    {list.length} {list.length === 1 ? 'chamado' : 'chamados'}
                    {urgent > 0 && <span className="font-medium text-brand-red"> · {urgent} {urgent === 1 ? 'urgente' : 'urgentes'}</span>}
                  </span>
                </span>
                <span className="font-display text-2xl font-bold tabular-nums leading-none text-gray-800 dark:text-gray-100">
                  {list.length}
                </span>
              </span>
              <StatusSegments byStatus={byStatus} />
              {active && (
                // Destaque do selecionado: triângulo no canto superior direito
                // (o overflow-hidden do card já recorta no arredondamento)
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 h-7 w-7 bg-brand-blue"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
                />
              )}
              {active && showBar && (
                <span
                  key={`${person.name}-${barKey}`}
                  aria-hidden="true"
                  className="absolute inset-x-4 bottom-2 h-[3px] origin-left rounded-full bg-brand-blue"
                  style={{ animation: `rotate-progress ${ROTATE_SECONDS}s linear forwards`, animationPlayState: playing ? 'running' : 'paused' }}
                />
              )}
            </button>
          )
        })}
      </nav>

      {/* Detalhe: tickets da pessoa */}
      <section className="panel flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-light px-4 py-3 dark:border-border-dark">
          <Avatar person={current.person} size="2.25rem" />
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-semibold text-gray-800 dark:text-gray-100" title={current.person.name}>
              {current.person.name}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {current.tickets.length} {current.tickets.length === 1 ? 'ticket' : 'tickets'}
              {current.urgent > 0 && <span className="text-brand-red"> · {current.urgent} urgente{current.urgent > 1 ? 's' : ''}</span>}
            </p>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5 lg:ml-auto">
            <button
              onClick={() => setStatusFilter(null)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                statusFilter === null ? 'bg-gray-800 text-white dark:bg-gray-100 dark:text-gray-900' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              Todos
            </button>
            {current.byStatus.map(({ key, count }) => (
              <button
                key={key}
                onClick={() => setStatusFilter(statusFilter === key ? null : key)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-gray-200 ${
                  statusFilter === key ? 'ring-2 ring-gray-800 dark:ring-gray-100' : ''
                }`}
                style={{ backgroundColor: `${STATUS_META[key].color}22` }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STATUS_META[key].color }} />
                {STATUS_META[key].label}
                <span className="tabular-nums opacity-70">{count}</span>
              </button>
            ))}
            <button
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={!playing}
              title={playing ? 'Pausar a troca automática dos colaboradores e das abas' : 'Retomar a troca automática'}
              className={`ml-1 flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${
                playing
                  ? 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-white/[0.05]'
                  : 'border-brand-blue bg-brand-blue text-white'
              }`}
            >
              <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
              {playing ? 'Pausar' : 'Retomar'}
            </button>
          </div>
        </header>

        <ul key={currentName} className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
          {visible.map((t) => (
            <li
              key={t.id}
              className="flex flex-col gap-1.5 border-b border-border-light px-4 py-3 last:border-b-0 dark:border-border-dark"
            >
              <div className="flex items-start gap-3">
                <p className="min-w-0 flex-1 text-sm font-medium text-gray-800 dark:text-gray-100" title={titleOf(t)}>
                  <span className="line-clamp-2 [overflow-wrap:anywhere]">{titleOf(t)}</span>
                </p>
                <PriorityFlag priority={t.priority} />
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <StatusChip status={t.displayStatus} />
                {t.tags?.map((tag) => <TagChip key={tag}>{tag}</TagChip>)}
                <span className="ml-auto text-xs tabular-nums text-gray-400" title={dateLabel(t.createdAt)}>
                  aberto {ageLabel(t.createdAt)}
                </span>
              </div>
            </li>
          ))}
          {visible.length === 0 && <li className="py-10 text-center text-sm text-gray-400">Nenhum ticket neste status</li>}
        </ul>
      </section>
    </div>
  )
}

import { useState } from 'react'
import { PriorityFlag } from '../../components/ui/PriorityFlag'
import { UNASSIGNED_NAME } from '../../services/clickupClient'

// Cores iguais às do Kanban / gráfico "Tarefas por Responsável"
export const STATUS_META = {
  fila: { label: 'Fila', color: '#85d9cf' },
  pendente: { label: 'Pendente', color: '#da4449' },
  aguardando_interno: { label: 'Ag. Interno', color: '#f2bb3a' },
  aguardando_externo: { label: 'Ag. Externo', color: '#eb6308' },
  retorno_datapar: { label: 'Retorno Datapar', color: '#094d93' },
  retorno_solicitante: { label: 'Retorno Solicitante', color: '#ab4aba' },
  backlog: { label: 'Backlog', color: '#f26aae' },
}

// Mesmo escopo do Kanban de hoje (+ Retorno Solicitante, que ele não mostrava).
// "Em execução" continua na aba própria.
export const STATUS_ORDER = Object.keys(STATUS_META)

const PRIORITY_RANK = { urgente: 0, alta: 1, normal: 2, baixa: 3 }

export function titleOf(t) {
  return t.title?.trim() || 'Sem título'
}

export function isUnassigned(person) {
  return person.name === UNASSIGNED_NAME
}

// Um ticket com vários responsáveis aparece na lista de cada um (mesma regra
// do Dashboard e da aba Em Execução). Dentro de cada pessoa: prioridade
// primeiro, e os mais antigos antes dos recentes.
export function groupByUser(tickets) {
  const scoped = tickets.filter((t) => STATUS_META[t.displayStatus])
  const byPerson = new Map()

  scoped.forEach((t) => {
    const people = t.assignees?.length
      ? t.assignees
      : [{ name: t.assignee, photo: t.assigneePhoto, initials: t.assigneeInitials }]
    // Dois responsáveis com o mesmo nome (homônimos) cairiam no mesmo grupo e
    // duplicariam o ticket: conta uma vez só por nome.
    const seen = new Set()
    people.forEach((p) => {
      if (seen.has(p.name)) return
      seen.add(p.name)
      if (!byPerson.has(p.name)) byPerson.set(p.name, { person: p, tickets: [] })
      byPerson.get(p.name).tickets.push(t)
    })
  })

  const groups = [...byPerson.values()].map((g) => ({
    ...g,
    tickets: [...g.tickets].sort(
      (a, b) =>
        (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2) ||
        new Date(a.createdAt) - new Date(b.createdAt),
    ),
    byStatus: STATUS_ORDER.map((key) => ({
      key,
      count: g.tickets.filter((t) => t.displayStatus === key).length,
    })).filter((s) => s.count > 0),
    urgent: g.tickets.filter((t) => t.priority === 'urgente').length,
  }))

  // "Aguardando responsável" (sem dono) sempre no topo — é o que precisa de ação
  return groups.sort(
    (a, b) =>
      Number(isUnassigned(b.person)) - Number(isUnassigned(a.person)) ||
      b.tickets.length - a.tickets.length ||
      a.person.name.localeCompare(b.person.name, 'pt-BR'),
  )
}

const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
export function ageLabel(iso) {
  const days = Math.floor((Date.now() - new Date(iso)) / 86400000)
  if (days < 0) return new Date(iso).toLocaleDateString('pt-BR')
  if (days > 45) return new Date(iso).toLocaleDateString('pt-BR')
  return rtf.format(-days, 'day')
}
export function dateLabel(iso) {
  return new Date(iso).toLocaleDateString('pt-BR')
}

export function Avatar({ person, size = '1.5rem' }) {
  const [broken, setBroken] = useState(false)
  const style = { width: size, height: size }
  if (person.photo && !broken) {
    return (
      <img
        src={person.photo}
        alt=""
        onError={() => setBroken(true)}
        style={style}
        className="shrink-0 rounded-full object-cover"
      />
    )
  }
  return (
    <div
      style={{ ...style, fontSize: `calc(${size} * 0.38)` }}
      className="flex shrink-0 items-center justify-center rounded-full bg-brand-blue font-semibold text-white"
    >
      {person.initials}
    </div>
  )
}

export function StatusChip({ status, className = '' }) {
  const meta = STATUS_META[status]
  if (!meta) return null
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.6875rem] font-medium text-gray-700 dark:text-gray-200 ${className}`}
      style={{ backgroundColor: `${meta.color}22` }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  )
}

// Barrinha empilhada: distribuição de status de uma pessoa
export function StatusBar({ byStatus, className = '' }) {
  const total = byStatus.reduce((s, x) => s + x.count, 0) || 1
  return (
    <div className={`flex h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ${className}`}>
      {byStatus.map(({ key, count }) => (
        <div
          key={key}
          title={`${STATUS_META[key].label}: ${count}`}
          style={{ width: `${(count / total) * 100}%`, backgroundColor: STATUS_META[key].color }}
        />
      ))}
    </div>
  )
}

export function CountBadge({ children, tone = 'neutral' }) {
  const cls =
    tone === 'urgent'
      ? 'bg-brand-red/10 text-brand-red'
      : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${cls}`}>{children}</span>
  )
}

export { PriorityFlag }

import { Avatar, PriorityFlag, ageLabel, dateLabel, titleOf, isUnassigned } from './by-user/shared'
import { TagChip } from '../ui/TagChip'

const PRIORITY_RANK = { urgente: 0, alta: 1, normal: 2, baixa: 3 }

// Um ticket com vários responsáveis aparece para cada um (mesma regra do
// Dashboard). Dentro de cada pessoa: urgentes primeiro, depois os mais antigos.
function groupByPerson(tickets) {
  const byPerson = new Map()
  tickets.forEach((t) => {
    const people = t.assignees?.length
      ? t.assignees
      : [{ name: t.assignee, photo: t.assigneePhoto, initials: t.assigneeInitials }]
    const seen = new Set()
    people.forEach((p) => {
      if (isUnassigned(p) || seen.has(p.name)) return
      seen.add(p.name)
      if (!byPerson.has(p.name)) byPerson.set(p.name, { person: p, tickets: [] })
      byPerson.get(p.name).tickets.push(t)
    })
  })
  return [...byPerson.values()]
    .map((g) => ({
      ...g,
      tickets: [...g.tickets].sort(
        (a, b) =>
          (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2) ||
          new Date(a.createdAt) - new Date(b.createdAt),
      ),
    }))
    .sort((a, b) => b.tickets.length - a.tickets.length || a.person.name.localeCompare(b.person.name, 'pt-BR'))
}

// Distribui as pessoas ocupando toda a largura e a altura: até 4 em uma fila,
// até 12 em duas, acima disso três. As filas ficam equilibradas (ex.: 5 pessoas
// = 3 + 2) e cada painel se estica para a fila fechar sem sobra na lateral.
const GRID_COLS = 60 // divisível por 1-6, 10, 12 painéis por fila
function layoutFor(n) {
  const rows = n <= 4 ? 1 : n <= 12 ? 2 : 3
  const sizes = Array.from({ length: rows }, (_, r) => Math.floor(n / rows) + (r < n % rows ? 1 : 0))
  const spans = sizes.flatMap((size) => Array(size).fill(Math.floor(GRID_COLS / size)))
  return { rows, spans }
}

// Lista simples: cada chamado é uma linha separada por um fio fino, sem cards
// dentro do painel. A prioridade aparece só como texto/bandeira.
function ExecutionRow({ ticket }) {
  return (
    <li className="flex shrink-0 flex-col gap-1.5 border-b border-border-light px-4 py-3 last:border-b-0 dark:border-border-dark">
      <p
        className="line-clamp-3 text-sm font-medium leading-snug text-gray-800 [overflow-wrap:anywhere] dark:text-gray-100"
        title={titleOf(ticket)}
      >
        {titleOf(ticket)}
      </p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <PriorityFlag priority={ticket.priority} />
        {ticket.tags?.map((tag) => (
          <TagChip key={tag}>{tag}</TagChip>
        ))}
        <span className="ml-auto text-xs tabular-nums text-gray-400" title={dateLabel(ticket.createdAt)}>
          aberto {ageLabel(ticket.createdAt)}
        </span>
      </div>
    </li>
  )
}

function PersonPanel({ person, tickets, span }) {
  const urgent = tickets.filter((t) => t.priority === 'urgente').length
  return (
    <section
      className="panel flex h-full w-[85vw] max-w-[21.25rem] shrink-0 snap-start flex-col overflow-hidden p-0 lg:w-auto lg:max-w-none lg:shrink"
      style={{ gridColumn: `span ${span}` }}
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-border-light px-4 py-3 dark:border-border-dark">
        <Avatar person={person} size="2.25rem" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-semibold text-gray-800 dark:text-gray-100" title={person.name}>
            {person.name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {tickets.length} em execução
            {urgent > 0 && (
              <span className="font-medium text-brand-red">
                {' '}· {urgent} {urgent === 1 ? 'urgente' : 'urgentes'}
              </span>
            )}
          </p>
        </div>
        <span className="font-display text-3xl font-bold leading-none tabular-nums text-gray-800 dark:text-gray-100">
          {tickets.length}
        </span>
      </header>

      <ul className="thin-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        {tickets.map((t) => (
          <ExecutionRow key={t.id} ticket={t} />
        ))}
      </ul>
    </section>
  )
}

export function ExecutionGrid({ tickets }) {
  const columns = groupByPerson(tickets)
  const total = new Set(columns.flatMap((c) => c.tickets.map((t) => t.id))).size
  const urgentTotal = new Set(
    columns.flatMap((c) => c.tickets.filter((t) => t.priority === 'urgente').map((t) => t.id)),
  ).size
  const { rows, spans } = layoutFor(columns.length)

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        <span className="font-semibold text-gray-700 dark:text-gray-200">{total}</span>{' '}
        {total === 1 ? 'ticket' : 'tickets'} em execução · {columns.length}{' '}
        {columns.length === 1 ? 'pessoa' : 'pessoas'}
        {urgentTotal > 0 && (
          <span className="font-medium text-brand-red">
            {' '}· {urgentTotal} {urgentTotal === 1 ? 'urgente' : 'urgentes'}
          </span>
        )}
      </p>

      {columns.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">Nenhum ticket em execução</p>
      ) : (
        // Mobile/tablet: faixa horizontal com snap, uma pessoa por vez.
        // lg+: grade que preenche a largura e a altura da tela, sem rolagem
        // da página (cada painel rola por dentro se tiver muitos chamados).
        <div
          className="thin-scrollbar flex h-[calc(100dvh-260px)] snap-x snap-mandatory gap-3 overflow-x-auto pb-1 lg:grid lg:h-full lg:min-h-0 lg:snap-none lg:grid-cols-[repeat(60,minmax(0,1fr))] lg:grid-rows-[repeat(var(--rows),minmax(0,1fr))] lg:overflow-visible lg:pb-0"
          style={{ '--rows': rows }}
        >
          {columns.map(({ person, tickets: list }, i) => (
            <PersonPanel
              key={person.name}
              person={person}
              tickets={list}
              span={spans[i]}
            />
          ))}
        </div>
      )}
    </div>
  )
}

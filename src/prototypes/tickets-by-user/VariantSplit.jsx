import { useEffect, useMemo, useState } from 'react'
import {
  Avatar, CountBadge, PriorityFlag, STATUS_META, StatusBar, StatusChip, ageLabel, dateLabel, groupByUser, titleOf,
} from './shared'
import { TagChip } from '../../components/ui/TagChip'

export function VariantSplit({ tickets }) {
  const groups = useMemo(() => groupByUser(tickets), [tickets])
  const [selected, setSelected] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)

  // Se a pessoa selecionada sumir (refresh do ClickUp), volta pra primeira
  const current = groups.find((g) => g.person.name === selected) || groups[0]
  useEffect(() => setStatusFilter(null), [current?.person.name])

  if (!current) {
    return <p className="py-10 text-center text-sm text-gray-400">Nenhum ticket</p>
  }

  const visible = statusFilter ? current.tickets.filter((t) => t.displayStatus === statusFilter) : current.tickets

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-0 flex-col gap-3 lg:h-full lg:flex-row">
      {/* Mestre: pessoas. Mobile = faixa horizontal; desktop = coluna */}
      <nav
        aria-label="Responsáveis"
        className="thin-scrollbar flex shrink-0 snap-x gap-2 overflow-x-auto pb-1 lg:w-64 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 xl:w-72"
      >
        {groups.map(({ person, tickets: list, byStatus, urgent }) => {
          const active = person.name === current.person.name
          return (
            <button
              key={person.name}
              onClick={() => setSelected(person.name)}
              aria-current={active ? 'true' : undefined}
              className={`panel flex w-52 shrink-0 snap-start flex-col gap-2 px-3 py-2.5 text-left transition-colors lg:w-auto ${
                active ? '!border-brand-blue ring-1 ring-brand-blue' : 'hover:bg-gray-50 dark:hover:bg-white/[0.03]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Avatar person={person} />
                <span className="min-w-0 truncate font-display text-sm font-semibold text-gray-800 dark:text-gray-100" title={person.name}>
                  {person.name}
                </span>
                <span className="ml-auto flex shrink-0 items-center gap-1">
                  {urgent > 0 && <CountBadge tone="urgent">{urgent}</CountBadge>}
                  <CountBadge>{list.length}</CountBadge>
                </span>
              </span>
              <StatusBar byStatus={byStatus} />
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

          <div className="flex min-w-0 flex-wrap gap-1.5 lg:ml-auto">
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
          </div>
        </header>

        <ul className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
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

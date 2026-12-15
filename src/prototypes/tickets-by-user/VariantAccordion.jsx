import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  Avatar, CountBadge, PriorityFlag, STATUS_META, StatusBar, ageLabel, dateLabel, groupByUser, titleOf,
} from './shared'

export function VariantAccordion({ tickets }) {
  const groups = useMemo(() => groupByUser(tickets), [tickets])
  const [open, setOpen] = useState(() => new Set())
  const allOpen = groups.length > 0 && groups.every((g) => open.has(g.person.name))

  const toggle = (name) =>
    setOpen((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-0 flex-col gap-3 lg:h-full">
      <div className="flex shrink-0 items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {(() => {
            const n = tickets.filter((t) => STATUS_META[t.displayStatus]).length
            return `${n} ${n === 1 ? 'ticket' : 'tickets'} · ${groups.length} ${groups.length === 1 ? 'responsável' : 'responsáveis'}`
          })()}
        </p>
        <button
          onClick={() => setOpen(allOpen ? new Set() : new Set(groups.map((g) => g.person.name)))}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-brand-blue hover:bg-brand-blue/10"
        >
          {allOpen ? 'Recolher todos' : 'Expandir todos'}
        </button>
      </div>

      <div className="thin-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {groups.length === 0 && <p className="py-10 text-center text-sm text-gray-400">Nenhum ticket</p>}
        {groups.map(({ person, tickets: list, byStatus, urgent }) => {
          const isOpen = open.has(person.name)
          return (
            <div key={person.name} className="panel shrink-0 overflow-hidden">
              <button
                onClick={() => toggle(person.name)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-white/[0.03]"
              >
                <Avatar person={person} size="2rem" />
                <span className="min-w-0 flex-1 truncate font-display text-sm font-semibold text-gray-800 dark:text-gray-100 md:w-48 md:flex-none" title={person.name}>
                  {person.name}
                </span>

                <span className="hidden min-w-0 flex-1 flex-wrap gap-1.5 md:flex">
                  {byStatus.map(({ key, count }) => (
                    <span
                      key={key}
                      className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.6875rem] font-medium text-gray-700 dark:text-gray-200"
                      style={{ backgroundColor: `${STATUS_META[key].color}22` }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STATUS_META[key].color }} />
                      {STATUS_META[key].label}
                      <span className="tabular-nums opacity-70">{count}</span>
                    </span>
                  ))}
                </span>
                
                <span className="flex shrink-0 items-center gap-2 md:ml-auto">
                  {urgent > 0 && <CountBadge tone="urgent">{urgent}<span className="hidden sm:inline"> urg.</span></CountBadge>}
                  <CountBadge>{list.length}</CountBadge>
                  <ChevronDown
                    size="1rem"
                    className={`text-gray-400 transition-transform duration-200 ease-out ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              {isOpen && (
                <ul className="border-t border-border-light dark:border-border-dark">
                  {list.map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center gap-3 border-b border-border-light px-4 py-2 pl-[3.75rem] last:border-b-0 dark:border-border-dark"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: STATUS_META[t.displayStatus].color }}
                        title={STATUS_META[t.displayStatus].label}
                      />
                      <p className="min-w-0 flex-1 truncate text-sm text-gray-800 dark:text-gray-100" title={titleOf(t)}>
                        {titleOf(t)}
                      </p>
                      <span className="hidden shrink-0 text-xs text-gray-500 dark:text-gray-400 sm:inline">
                        {STATUS_META[t.displayStatus].label}
                      </span>
                      <PriorityFlag priority={t.priority} compact />
                      <span className="w-20 shrink-0 text-right text-xs tabular-nums text-gray-400" title={dateLabel(t.createdAt)}>
                        {ageLabel(t.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

import {
  Avatar, CountBadge, PriorityFlag, StatusBar, StatusChip, ageLabel, dateLabel, groupByUser, titleOf, isUnassigned,
} from './shared'
import { TagChip } from '../../components/ui/TagChip'

// Colunas da "tabela" (a partir do lg). Abaixo disso a linha vira 2 linhas.
const COLS = 'lg:grid lg:grid-cols-[6.5rem_minmax(0,1fr)_9.5rem_minmax(0,14rem)_6rem] lg:items-center lg:gap-3'

export function VariantGrouped({ tickets }) {
  const groups = groupByUser(tickets)

  return (
    <div className="panel flex h-[calc(100dvh-14rem)] min-h-0 flex-col overflow-hidden lg:h-full">
      <div className={`hidden shrink-0 border-b border-border-light bg-surface-card px-4 py-2 text-[0.6875rem] font-semibold uppercase tracking-wide text-gray-400 dark:border-border-dark dark:bg-surface-dark-card ${COLS}`}>
        <span>Prioridade</span>
        <span>Chamado</span>
        <span>Status</span>
        <span>Etiquetas</span>
        <span className="text-right">Aberto</span>
      </div>

      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
        {groups.length === 0 && <p className="py-10 text-center text-sm text-gray-400">Nenhum ticket</p>}
        {groups.map(({ person, tickets: list, byStatus, urgent }) => (
          <section key={person.name}>
            <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border-light bg-gray-50 px-4 py-2 dark:border-border-dark dark:bg-[#202127]">
              <Avatar person={person} size="1.75rem" />
              <h3 className="min-w-0 truncate font-display text-sm font-semibold text-gray-800 dark:text-gray-100" title={person.name}>
                {person.name}
              </h3>
              <CountBadge>{list.length}</CountBadge>
              {urgent > 0 && <CountBadge tone="urgent">{urgent} urgente{urgent > 1 ? 's' : ''}</CountBadge>}
              <StatusBar byStatus={byStatus} className="ml-auto hidden w-40 shrink-0 sm:flex" />
            </header>

            <ul>
              {list.map((t) => (
                <li
                  key={t.id}
                  className={`flex flex-col gap-1 border-b border-border-light px-4 py-2.5 last:border-b-0 hover:bg-gray-50/70 dark:border-border-dark dark:hover:bg-white/[0.03] ${COLS}`}
                >
                  <div className="flex items-center justify-between gap-2 lg:block">
                    <PriorityFlag priority={t.priority} />
                    <span className="text-xs tabular-nums text-gray-400 lg:hidden" title={dateLabel(t.createdAt)}>
                      {ageLabel(t.createdAt)}
                    </span>
                  </div>
                  <p className="line-clamp-2 min-w-0 text-sm [overflow-wrap:anywhere] text-gray-800 dark:text-gray-100" title={titleOf(t)}>
                    {titleOf(t)}
                  </p>
                  <div><StatusChip status={t.displayStatus} /></div>
                  <div className="flex min-w-0 flex-wrap gap-1 overflow-hidden lg:max-h-[3.25rem]">
                    {t.tags?.map((tag) => <TagChip key={tag}>{tag}</TagChip>)}
                  </div>
                  <span className="hidden text-right text-xs tabular-nums text-gray-500 dark:text-gray-400 lg:block" title={dateLabel(t.createdAt)}>
                    {ageLabel(t.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

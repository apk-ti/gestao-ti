import { UNASSIGNED_NAME } from "../../services/clickupClient";

// Mesmas cores usadas no ClickUp para cada status
const STATUS_SEGMENTS = [
  { key: "backlog", label: "Backlog", color: "#ff66a4" },
  { key: "pendente", label: "Pendente", color: "#e5484d" },
  { key: "em_andamento", label: "Em Andamento", color: "#0091ff" },
  { key: "aguardando_interno", label: "Ag. Interno", color: "#ffb300" },
  { key: "aguardando_externo", label: "Ag. Externo", color: "#f76808" },
  { key: "retorno_datapar", label: "Retorno Datapar", color: "#094d93" },
  { key: "retorno_solicitante", label: "Retorno Solicitante", color: "#ab4aba" },
];

function firstName(fullName) {
  if (!fullName) return fullName;
  if (fullName === UNASSIGNED_NAME) return fullName;
  return fullName.trim().split(/\s+/)[0];
}

export function TasksByResponsibleChart({ data }) {
  return (
    <div className="panel flex shrink-0 flex-col p-4 lg:h-full lg:min-h-0 lg:flex-1 lg:shrink">
      <h3 className="font-display text-base font-semibold">
        Tarefas por Responsável
      </h3>
      <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
        Por status dos chamados
      </p>

      <div className="thin-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="my-auto flex flex-col gap-2">
        {data.map((row) => {
          return (
            <div key={row.assignee} className="flex items-center gap-3">
              <div className="flex w-32 shrink-0 items-center gap-2">
                {row.photo ? (
                  <img
                    src={row.photo}
                    alt={row.assignee}
                    className="h-6 w-6 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-blue text-[0.625rem] font-semibold text-white">
                    {row.initials}
                  </div>
                )}
                <span className="truncate text-sm text-gray-700 dark:text-gray-200">
                  {firstName(row.assignee)}
                </span>
              </div>

              <div className="flex h-6 flex-1 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-800">
                {STATUS_SEGMENTS.map(({ key, color }) => {
                  const count = row[key];
                  if (!count) return null;
                  return (
                    <div
                      key={key}
                      className="flex min-w-[1.25rem] items-center justify-center text-[0.6875rem] font-semibold text-white"
                      style={{
                        backgroundColor: color,
                        flexGrow: count,
                        flexBasis: 0,
                      }}
                    >
                      {count}
                    </div>
                  );
                })}
              </div>

              <span className="w-8 shrink-0 text-right text-xs text-gray-400">
                {row.total}
              </span>
            </div>
          );
        })}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] text-gray-500 dark:text-gray-400">
        {STATUS_SEGMENTS.map(({ key, label, color }) => (
          <span key={key} className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="h-3 w-3 shrink-0 rounded"
              style={{ backgroundColor: color }}
            />{" "}
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
import { KanbanColumn } from "./KanbanColumn";

const COLUMNS = [
  { key: "fila", title: "Fila", color: "#85d9cf" },
  { key: "pendente", title: "Pendente", color: "#e5484d" },
  { key: "aguardando_interno", title: "Aguardando Interno", color: "#ffb300" },
  { key: "aguardando_externo", title: "Aguardando Externo", color: "#f76808" },
  { key: "retorno_datapar", title: "Retorno Datapar", color: "#094d93" },
  { key: "backlog", title: "Backlog", color: "#ff66a4" },
];

export function KanbanBoard({ tickets }) {
  return (
    // Mobile/tablet: scroll horizontal com "snap" — cada coluna ocupa quase a
    // largura inteira da tela e a rolagem para alinhada nela (como trocar de
    // cartão), já que 5 colunas lado a lado não cabem numa tela de celular.
    // A partir do lg, volta a ser o board tradicional com todas as colunas
    // visíveis e altura travada na tela.
    <div className="thin-scrollbar flex h-[calc(100dvh-230px)] snap-x snap-mandatory gap-3 overflow-x-auto pb-1 lg:h-full lg:min-h-0 lg:snap-none">
      {COLUMNS.map(({ key, title, color }) => (
        <KanbanColumn
          key={key}
          title={title}
          color={color}
          tickets={tickets.filter((t) => t.displayStatus === key)}
        />
      ))}
    </div>
  );
}
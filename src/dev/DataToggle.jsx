// DEV ONLY — alternador de dados (Real / Demo / Pior caso / Vazio / 1 ticket / 1.000).
// Fica no canto inferior direito, fora do caminho; guarda a escolha em ?data=.
// Nunca entra no build de produção (importado só sob import.meta.env.DEV).
import { DATA_STATES } from './fixtures'

export function DataToggle() {
  const current = new URLSearchParams(window.location.search).get('data') || 'real'

  const choose = (key) => {
    const url = new URL(window.location)
    if (key === 'real') url.searchParams.delete('data')
    else url.searchParams.set('data', key)
    window.location.assign(url) // recarrega: refaz a busca com a fonte escolhida
  }

  return (
    <div
      role="group"
      aria-label="Fonte dos dados (somente desenvolvimento)"
      style={{
        position: 'fixed', right: 16, bottom: window.innerWidth < 1024 ? 76 : 16, zIndex: 2147483646, display: 'flex', gap: 2, padding: 3,
        borderRadius: 999, background: '#e5e7eb', boxShadow: '0 1px 4px rgba(0,0,0,.25)',
        font: '12px -apple-system, "Segoe UI", sans-serif',
      }}
    >
      {DATA_STATES.map(([key, label]) => (
        <button
          key={key}
          onClick={() => choose(key)}
          aria-pressed={current === key}
          style={{
            border: 0, cursor: 'pointer', padding: '5px 10px', borderRadius: 999, whiteSpace: 'nowrap',
            background: current === key ? '#fff' : 'transparent', color: current === key ? '#111' : '#555',
            boxShadow: current === key ? '0 1px 2px rgba(0,0,0,.2)' : 'none', font: 'inherit',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

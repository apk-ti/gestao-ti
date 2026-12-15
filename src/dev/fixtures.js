// DEV ONLY — dados de teste para o alternador "Real / Demo / Pior caso / Vazio / 1 item / 1000".
// Formato idêntico ao da API do ClickUp (passa pelo mesmo mapClickUpTaskToTicket).
// Todos os valores são plausíveis (nomes reais de padrões existentes, limites do ClickUp):
// nada de "aaaa…". Domínios em example.com/.test.
import demo from './demo'

const NOW = Date.now()
const DAY = 86400000
const ago = (d) => String(NOW - d * DAY)

const P = {
  aleks: { username: 'Aleksandra Wiśniewska-Kowalczyk', email: 'aleksandra@example.com', initials: 'AW' },
  chris: { username: 'Christopher Alexander Montgomery III', email: 'chris@example.com', initials: 'CI' }, // iniciais "erradas" vindas da API
  jo: { username: 'Jo', email: 'jo@example.com', initials: 'J' },
  j: { username: 'J', email: 'j@example.com', initials: 'J' },
  olaf: { username: 'Ólafur Darri Ólafsson', email: 'olafur@example.com', initials: 'ÓÓ' },
  dang: { username: 'Đặng Thị Ngọc Hân', email: 'han@example.com', initials: 'ĐH' },
  cjk: { username: '王秀英', email: 'wang@example.com', initials: '王' },
  rtl: { username: 'نور الهدى عبد الرحمن', email: 'nour@example.com', initials: 'نع' },
  fox: { username: '🦊 Fox', email: 'fox@example.com', initials: '🦊' },
  priya: { username: '👩🏽‍💻 Priya', email: 'priya@example.com', initials: '👩' },
  sam: { username: '  Sam   Lee ', email: 'sam@example.com', initials: 'SL' },
  // sem username: o painel cai no e-mail (longo, sem espaços)
  emailOnly: { email: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com', initials: 'BF' },
  // foto que dá 404
  broken: { username: 'Seán O\'Brien-Ó Súilleabháin', email: 'sean@example.com', initials: 'SO', profilePicture: 'https://example.com/avatars/404-not-found.png' },
  dana: { username: 'dana', email: 'dana@example.com', initials: 'D' },
  // dois usuários DIFERENTES com o mesmo nome
  twin1: { username: 'Rafael Souza', email: 'rafael.souza@example.com', initials: 'RS' },
  twin2: { username: 'Rafael Souza', email: 'rafael.souza2@example.com', initials: 'RS' },
}

const S = {
  fila: ['fila', 'open'], backlog: ['backlog', 'unstarted'], pendente: ['pendente', 'unstarted'], exec: ['em execução', 'custom'],
  ai: ['aguardando interno', 'custom'], ae: ['aguardando externo', 'custom'], rd: ['retorno datapar', 'custom'],
  rs: ['retorno solicitante', 'custom'], pe: ['pré-encerrado', 'done'], canc: ['cancelado', 'done'], conc: ['concluido', 'closed'],
}

const LONG_TITLE =
  'Erro ao emitir MDF-e para carga com múltiplos destinatários, CIOT pendente de averiguação e seguro averbado fora do prazo na filial de Chapecó/SC — cliente Transportes e Logística Integrada do Sul Ltda'
const TITLES = [
  LONG_TITLE,
  'Benachrichtigungseinstellungen für Fahrer zurücksetzen',
  'Ajuste',
  '   ',
  '',
  '<b>Relatório</b> &amp; **resumo** <script>alert(1)</script>',
  'Primeira linha\nSegunda linha do mesmo chamado',
  '🚚 Rota Curitiba → Joinville 🚨',
  '本日の配送レポートが空になる',
  'Integração com seguradora retorna "protocolo inválido" após envio do manifesto eletrônico de carga fracionada',
  'IMG_20250914_183022_HDR_portrait_edited_edited.HEIC não anexa na ocorrência',
]
const TAGS = ['gr', 'manifesto', 'ciot', 'relatório', 'geral', 'outros', 'integração fiscal', 'urgente-cliente', 'financeiro', 'cadastro', 'seguro', 'monitoramento']

let seq = 0
function task(over) {
  seq += 1
  const created = over.createdDays ?? 3 + (seq % 40)
  const [status, type] = S[over.s || 'pendente']
  const closed = over.s === 'conc' || over.s === 'canc'
  return {
    id: `w${seq}`,
    name: over.name ?? TITLES[seq % TITLES.length],
    status: { status, type },
    priority: over.priority === undefined ? { priority: ['urgent', 'high', 'normal', 'low'][seq % 4] } : over.priority,
    tags: (over.tags ?? TAGS.slice(0, 1 + (seq % 3))).map((name) => ({ name })),
    assignees: over.assignees ?? [],
    date_created: ago(created),
    start_date: over.start === undefined ? ago(created) : over.start,
    date_closed: closed ? ago(created - 2) : null,
    date_updated: ago(1),
  }
}

function buildWorst() {
  seq = 0
  const out = []
  const people = Object.values(P)

  // Uma pessoa com MUITOS tickets (lista longa) e várias com 1–2
  for (let i = 0; i < 38; i += 1)
    out.push(task({ s: ['pendente', 'ai', 'ae', 'rd', 'rs', 'backlog', 'exec'][i % 7], assignees: [P.aleks] }))
  people.forEach((p, i) => {
    const n = 1 + (i % 3)
    for (let k = 0; k < n; k += 1)
      out.push(task({ s: ['pendente', 'ai', 'ae', 'rd', 'rs', 'backlog', 'exec'][(i + k) % 7], assignees: [p] }))
  })

  // Vários responsáveis no mesmo ticket (e com nomes muito longos)
  out.push(task({ s: 'exec', assignees: [P.chris, P.aleks, P.emailOnly, P.priya] }))
  out.push(task({ s: 'pendente', assignees: [P.twin1, P.twin2] }))

  // Sem responsável: fila (6) — o painel mostra "Aguardando responsável"
  for (let i = 0; i < 6; i += 1) out.push(task({ s: 'fila', assignees: [] }))

  // 12 etiquetas num ticket + uma etiqueta muito larga
  out.push(task({ s: 'pendente', assignees: [P.jo], tags: TAGS }))
  out.push(task({ s: 'ai', assignees: [P.j], tags: ['feedback-de-cliente-enterprise-durante-o-onboarding-internacional'] }))

  // Sem prioridade, sem etiqueta, sem start_date
  out.push(task({ s: 'pendente', assignees: [P.dana], priority: null, tags: [], start: null }))

  // Datas extremas
  out.push(task({ s: 'pendente', assignees: [P.sam], createdDays: 0 })) // agora
  out.push(task({ s: 'backlog', assignees: [P.sam], createdDays: 1095 })) // 3 anos
  out.push(task({ s: 'backlog', assignees: [P.sam], createdDays: -9 })) // data futura
  out.push(task({ s: 'rs', assignees: [P.sam], start: '0' })) // timestamp zero (cai pro date_created)
  out.push(task({ s: 'pe', assignees: [P.sam] }))
  out.push(task({ s: 'pe', assignees: [P.sam] }))

  // Concluídos / cancelados (alimentam KPIs e gráficos): todos os usuários, ciclos de 0 h a 400 dias
  people.forEach((p, i) => {
    for (let k = 0; k < 4; k += 1) out.push(task({ s: 'conc', assignees: [p], createdDays: 2 + ((i * 7 + k * 31) % 60) }))
  })
  out.push(task({ s: 'conc', assignees: [P.aleks], createdDays: 400 }))
  out.push(task({ s: 'canc', assignees: [P.chris], createdDays: 20 }))
  return out
}

function buildHuge() {
  seq = 0
  const out = []
  const names = Array.from({ length: 24 }, (_, i) => ({ username: `Colaborador ${i + 1} da Equipe de Suporte`, email: `c${i + 1}@example.com`, initials: `C${i + 1}` }))
  const st = ['fila', 'backlog', 'pendente', 'exec', 'ai', 'ae', 'rd', 'rs', 'conc', 'conc', 'conc', 'canc']
  for (let i = 0; i < 1000; i += 1) {
    const s = st[i % st.length]
    out.push(task({ s, assignees: s === 'fila' ? [] : [names[i % names.length]], createdDays: 1 + (i % 85), name: TITLES[i % TITLES.length] }))
  }
  return out
}

export function getFixture(kind) {
  switch (kind) {
    case 'demo':
      return demo
    case 'worst':
      return buildWorst()
    case 'empty':
      return []
    case 'one': {
      seq = 0
      return [task({ s: 'pendente', assignees: [P.jo], name: 'Único ticket' })]
    }
    case '1000':
      return buildHuge()
    default:
      return null
  }
}

export const DATA_STATES = [
  ['real', 'Real'],
  ['demo', 'Demo'],
  ['worst', 'Pior caso'],
  ['empty', 'Vazio'],
  ['one', '1 ticket'],
  ['1000', '1.000'],
]

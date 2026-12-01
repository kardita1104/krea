/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * MODO DEMOSTRACIÓN
 * Imita el cliente de Supabase con datos de ejemplo guardados en el navegador
 * (localStorage). Se usa solo cuando no hay credenciales de Supabase, para
 * presentar el prototipo con todas sus pantallas. Nada sale del navegador.
 */
import { DEFAULT_SERVICES } from './constants'
import { SAMPLE_TEMPLATES } from './sampleTemplates'

type Row = Record<string, any>
type Tables = Record<string, Row[]>

const KEY = 'krea-demo-v1'
const uid = () => (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`)
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()
const DAY = 60 * 24

export const DEMO_ACCOUNTS = [
  { email: 'cliente@krea.demo', id: 'c1', label: 'Cliente', who: 'Valentina · Arepas La Esquina' },
  { email: 'disenadora@krea.demo', id: 'd1', label: 'Diseñadora', who: 'Camila Torres' },
  { email: 'admin@krea.demo', id: 'a1', label: 'Administrador', who: 'Equipo KREA' },
]

/* ---------- imágenes de ejemplo (SVG) para archivos y adjuntos ---------- */
const svg = (s: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`
const LOGO_NUBE = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#FFE5E8"/><circle cx="200" cy="170" r="110" fill="#ED2939"/><path d="M150 150c-20 0-30-24-12-34 0-24 30-32 42-16 10-20 44-18 50 4 22-4 32 22 16 34z" fill="#fff"/><path d="M160 180l40 110 40-110z" fill="#fff" stroke="#C9162B" stroke-width="8" stroke-linejoin="round"/><path d="M172 205h56M182 235h36" stroke="#C9162B" stroke-width="6" stroke-linecap="round"/><text x="200" y="345" font-family="Montserrat,Arial" font-weight="900" font-style="italic" font-size="44" text-anchor="middle" fill="#C9162B">HELADOS NUBE</text></svg>`)
const MOOD_AREPAS = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/><rect x="16" y="16" width="176" height="128" rx="20" fill="#ED2939"/><rect x="208" y="16" width="176" height="128" rx="20" fill="#FFE5E8"/><rect x="16" y="156" width="112" height="128" rx="20" fill="#C9162B"/><rect x="140" y="156" width="244" height="128" rx="20" fill="#FFF3F4"/><circle cx="296" cy="80" r="40" fill="#fff" stroke="#ED2939" stroke-width="8"/><text x="104" y="92" font-family="Montserrat,Arial" font-weight="900" font-style="italic" font-size="30" text-anchor="middle" fill="#fff">CASERO</text><text x="262" y="228" font-family="Montserrat,Arial" font-weight="900" font-style="italic" font-size="26" text-anchor="middle" fill="#C9162B">HECHO A MANO</text></svg>`)

const CONDITIONS = `• 50% de anticipo para iniciar y 50% contra entrega.
• Incluye 2 rondas de ajustes sobre la propuesta elegida.
• Entrega de archivos finales en PNG, JPG, PDF y editable.`

function seed(): { tables: Tables; files: Record<string, string> } {
  const p = (id: string, role: string, full_name: string, extra: Row = {}) => ({
    id, role, full_name, avatar_url: null, phone: null, business_name: null, bio: null, specialties: [], availability: 'disponible', created_at: ago(40 * DAY), updated_at: ago(1), ...extra,
  })
  const profiles = [
    p('c1', 'client', 'Valentina Ríos', { business_name: 'Arepas La Esquina', phone: '+57 300 123 4567' }),
    p('c2', 'client', 'Andrés Pardo', { business_name: 'Café Montaña', phone: '+57 311 555 0101' }),
    p('c3', 'client', 'Sofía Herrera', { business_name: 'Helados Nube' }),
    p('c4', 'client', 'Diego Salazar', { business_name: 'La Brasa Gastrobar', created_at: ago(3 * 60) }),
    p('d1', 'designer', 'Camila Torres', { bio: 'Diseñadora de marca. Seis años creando identidades para restaurantes y cafeterías.', specialties: ['Logotipos', 'Identidad visual', 'Menús'] }),
    p('d2', 'designer', 'Mateo Gómez', { availability: 'ocupado', bio: 'Ilustrador y diseñador de piezas para redes sociales y lanzamientos.', specialties: ['Redes sociales', 'Ilustración', 'Promociones'] }),
    p('d3', 'designer', 'Laura Méndez', { bio: 'Especialista en menús, empaques y piezas para domicilios.', specialties: ['Menús QR', 'Empaques', 'Domicilios'] }),
    p('a1', 'admin', 'Equipo KREA'),
  ]
  const r = (id: string, client_id: string, designer_id: string | null, x: Row) => ({
    id, client_id, designer_id, has_logo: false, has_identity: false, visual_style: '', budget_range: '', products: '', created_at: ago(DAY), updated_at: ago(60), ...x,
  })
  const design_requests = [
    r('r1', 'c1', 'd1', { business_name: 'Arepas La Esquina', business_type: 'restaurante', products: 'Arepas rellenas, jugos naturales y desayunos típicos', services: ['logotipo', 'identidad-visual', 'menus'], visual_style: 'Artesanal y cálido', budget_range: '$800.000 – $1.500.000', description: 'Abrimos hace un año en el barrio y queremos una marca que se vea casera pero profesional. Nos gustan los colores cálidos y que se note que todo es hecho a mano.', status: 'esperando_aprobacion', created_at: ago(5 * DAY), updated_at: ago(4 * DAY) }),
    r('r2', 'c1', 'd2', { business_name: 'Arepas La Esquina', business_type: 'restaurante', products: 'Combos de desayuno', services: ['redes-sociales', 'promociones'], has_logo: true, visual_style: 'Divertido y colorido', budget_range: '$300.000 – $800.000', description: 'Necesitamos 6 publicaciones y 4 historias para lanzar nuestros combos de desayuno.', status: 'finalizado', created_at: ago(30 * DAY), updated_at: ago(18 * DAY) }),
    r('r3', 'c2', null, { business_name: 'Café Montaña', business_type: 'cafeteria', products: 'Café de origen, métodos filtrados y repostería', services: ['menu-qr', 'carta-bebidas'], has_logo: true, has_identity: true, visual_style: 'Minimalista y limpio', budget_range: '$300.000 – $800.000', description: 'Queremos una carta de bebidas nueva y un menú QR para las mesas, manteniendo nuestro logo actual.', status: 'recibida', created_at: ago(DAY) }),
    r('r4', 'c3', 'd1', { business_name: 'Helados Nube', business_type: 'heladeria', products: 'Helados artesanales y malteadas', services: ['logotipo', 'domicilios'], visual_style: 'Divertido y colorido', budget_range: '$800.000 – $1.500.000', description: 'Somos una heladería nueva. Queremos un logo tierno y los stickers y bolsas para domicilios.', status: 'en_desarrollo', created_at: ago(12 * DAY), updated_at: ago(2 * DAY) }),
    r('r5', 'c4', null, { business_name: 'La Brasa Gastrobar', business_type: 'bar_gastrobar', products: 'Parrilla, cócteles y música en vivo', services: ['flyers', 'promociones'], has_logo: true, visual_style: 'Urbano y atrevido', budget_range: 'Prefiero que me asesoren', description: 'Necesitamos flyers para las noches de música en vivo y una promo de happy hour.', status: 'recibida', created_at: ago(3 * 60) }),
  ]
  const hist = (request_id: string, list: [string, number][]) => list.map(([status, min]) => ({ id: uid(), request_id, status, changed_by: null, created_at: ago(min) }))
  const request_status_history = [
    ...hist('r1', [['recibida', 5 * DAY], ['en_revision', 5 * DAY - 60], ['esperando_aprobacion', 4 * DAY]]),
    ...hist('r2', [['recibida', 30 * DAY], ['en_desarrollo', 27 * DAY], ['finalizado', 18 * DAY]]),
    ...hist('r3', [['recibida', DAY]]),
    ...hist('r4', [['recibida', 12 * DAY], ['en_revision', 11 * DAY], ['esperando_aprobacion', 10 * DAY], ['en_desarrollo', 9 * DAY]]),
    ...hist('r5', [['recibida', 3 * 60]]),
  ]
  const q = (id: string, x: Row) => ({ id, currency: 'COP', conditions: CONDITIONS, client_feedback: null, responded_at: null, ...x })
  const quotes = [
    q('q1', { request_id: 'r1', conversation_id: 'v1', designer_id: 'd1', client_id: 'c1', project_name: 'Identidad visual Arepas La Esquina', description: 'Logotipo (3 propuestas iniciales), paleta de color, tipografías, y carta física de 2 caras con su versión digital.', services: ['logotipo', 'identidad-visual', 'menus'], price: 1200000, delivery_days: 15, status: 'enviada', created_at: ago(4 * DAY) }),
    q('q2', { request_id: 'r2', conversation_id: 'v2', designer_id: 'd2', client_id: 'c1', project_name: 'Kit de lanzamiento de combos', description: '6 publicaciones y 4 historias animadas para Instagram.', services: ['redes-sociales', 'promociones'], price: 650000, delivery_days: 7, status: 'aceptada', created_at: ago(28 * DAY), responded_at: ago(27 * DAY) }),
    q('q3', { request_id: 'r4', conversation_id: 'v3', designer_id: 'd1', client_id: 'c3', project_name: 'Logo y empaques Helados Nube', description: 'Logotipo, stickers circulares y bolsa kraft para domicilios.', services: ['logotipo', 'domicilios'], price: 1450000, delivery_days: 20, status: 'aceptada', created_at: ago(10 * DAY), responded_at: ago(9 * DAY) }),
  ]
  const conversations = [
    { id: 'v1', client_id: 'c1', designer_id: 'd1', request_id: 'r1', created_at: ago(5 * DAY), last_message_at: ago(4 * DAY) },
    { id: 'v2', client_id: 'c1', designer_id: 'd2', request_id: 'r2', created_at: ago(29 * DAY), last_message_at: ago(18 * DAY) },
    { id: 'v3', client_id: 'c3', designer_id: 'd1', request_id: 'r4', created_at: ago(11 * DAY), last_message_at: ago(2 * DAY) },
  ]
  const m = (conversation_id: string, sender_id: string, body: string, min: number, x: Row = {}) => ({
    id: uid(), conversation_id, sender_id, body, attachment_path: null, attachment_name: null, attachment_mime: null, quote_id: null, kind: 'text', read_at: ago(min - 1), created_at: ago(min), ...x,
  })
  const messages = [
    m('v1', 'c1', '¡Hola Camila! Te escribo por la solicitud de Arepas La Esquina. Te comparto un tablero con lo que nos gusta.', 5 * DAY),
    m('v1', 'c1', '', 5 * DAY - 1, { attachment_path: 'conversations/v1/moodboard.svg', attachment_name: 'moodboard-arepas.svg', attachment_mime: 'image/svg+xml' }),
    m('v1', 'd1', '¡Hola Valentina! Qué bueno conocerlos. Ya revisé tu solicitud y el tablero. ¿Qué quieren que sienta la gente cuando vea la marca?', 5 * DAY - 25),
    m('v1', 'c1', 'Que es comida de casa, como la de la abuela, pero en un sitio moderno y alegre.', 5 * DAY - 40),
    m('v1', 'd1', 'Perfecto, eso me da una idea muy clara. Te preparo la propuesta con todo lo que necesitas.', 4 * DAY + 30, { read_at: null }),
    m('v1', 'd1', 'Te envié una cotización: Identidad visual Arepas La Esquina', 4 * DAY, { kind: 'quote', quote_id: 'q1', read_at: null }),
    m('v2', 'd2', '¡Hola! Ya tengo listas las publicaciones de los combos.', 28 * DAY),
    m('v2', 'd2', 'Te envié una cotización: Kit de lanzamiento de combos', 28 * DAY - 5, { kind: 'quote', quote_id: 'q2' }),
    m('v2', 'c1', 'El cliente aceptó la cotización', 27 * DAY, { kind: 'system', quote_id: 'q2' }),
    m('v2', 'd2', 'Te dejé los archivos finales en la pestaña de archivos. ¡Fue un gusto trabajar con ustedes!', 18 * DAY),
    m('v3', 'd1', 'Sofía, te comparto la primera versión del logo. ¿Qué te parece?', 2 * DAY + 60, { read_at: ago(2 * DAY) }),
    m('v3', 'd1', '', 2 * DAY + 59, { attachment_path: 'conversations/v3/logo-v1.svg', attachment_name: 'helados-nube-logo-v1.svg', attachment_mime: 'image/svg+xml', read_at: ago(2 * DAY) }),
    m('v3', 'c3', '¡Me encanta! ¿Podemos probar el cono un poco más grande?', 2 * DAY, { read_at: null }),
  ]
  const request_files = [
    { id: uid(), request_id: 'r1', uploaded_by: 'c1', storage_path: 'conversations/v1/moodboard.svg', file_name: 'moodboard-arepas.svg', mime_type: 'image/svg+xml', size_bytes: 2048, kind: 'chat', created_at: ago(5 * DAY - 1) },
    { id: uid(), request_id: 'r4', uploaded_by: 'd1', storage_path: 'conversations/v3/logo-v1.svg', file_name: 'helados-nube-logo-v1.svg', mime_type: 'image/svg+xml', size_bytes: 2304, kind: 'entregable', created_at: ago(2 * DAY + 59) },
  ]
  const services = DEFAULT_SERVICES.map((s, i) => ({ id: `s${i + 1}`, ...s, sort_order: i + 1, active: true, created_at: ago(60 * DAY) }))
  const templates = SAMPLE_TEMPLATES.map((t, i) => ({ ...t, id: `t${i + 1}`, created_by: 'a1', created_at: ago((i + 1) * DAY) }))
  const contact_messages = [
    { id: uid(), name: 'Juliana Castro', email: 'juliana@ejemplo.com', business: 'Panadería Trigo Dorado', message: 'Hola, ¿hacen diseño de empaques para pan? Tenemos dos sedes.', handled: false, created_at: ago(6 * 60) },
  ]
  return {
    tables: { profiles, design_requests, request_status_history, quotes, conversations, messages, request_files, services, templates, contact_messages },
    files: { 'conversations/v1/moodboard.svg': MOOD_AREPAS, 'conversations/v3/logo-v1.svg': LOGO_NUBE },
  }
}

/* --------------------------------- estado --------------------------------- */
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as ReturnType<typeof seed> & { session: string | null } } catch { /* sin almacenamiento */ }
  return { ...seed(), session: null as string | null }
}
const state = load()
const memFiles: Record<string, string> = {}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* lleno o no disponible */ }
}
export function resetDemo() {
  try { localStorage.removeItem(KEY) } catch { /* nada */ }
  location.reload()
}

const T = (name: string) => (state.tables[name] ??= [])
const byId = (table: string, id: unknown) => T(table).find((r) => r.id === id)
const me = () => (state.session ? byId('profiles', state.session) : null)
const isStaff = () => ['designer', 'admin'].includes(me()?.role)
const isAdmin = () => me()?.role === 'admin'

/** Reglas de visibilidad equivalentes a las políticas RLS */
function visible(table: string, r: Row): boolean {
  const u = me()
  switch (table) {
    case 'design_requests': return !!u && (r.client_id === u.id || isStaff())
    case 'request_files':
    case 'request_status_history': { const q = byId('design_requests', r.request_id); return !!q && visible('design_requests', q) }
    case 'conversations': return !!u && (r.client_id === u.id || r.designer_id === u.id || isAdmin())
    case 'messages': { const c = byId('conversations', r.conversation_id); return !!c && visible('conversations', c) }
    case 'quotes': return !!u && (r.client_id === u.id || r.designer_id === u.id || isAdmin())
    case 'templates': return r.is_published || isStaff()
    case 'services': return r.active || isAdmin()
    case 'contact_messages': return isStaff()
    default: return true
  }
}

/* -------------------------------- realtime -------------------------------- */
type Listener = { table: string; event: string; filter?: string; cb: (p: { new: Row }) => void }
const channels = new Map<object, Listener[]>()
function emit(table: string, event: 'INSERT' | 'UPDATE' | 'DELETE', row: Row) {
  for (const list of channels.values()) for (const l of list) {
    if (l.table !== table || (l.event !== '*' && l.event !== event)) continue
    if (l.filter) { const [col, val] = l.filter.split('=eq.'); if (String(row[col!]) !== val) continue }
    if (!visible(table, row)) continue
    setTimeout(() => l.cb({ new: { ...row } }), 0)
  }
}

/* -------------------------------- triggers -------------------------------- */
const DEFAULTS: Record<string, () => Row> = {
  design_requests: () => ({ designer_id: null, status: 'recibida', has_logo: false, has_identity: false, products: '', services: [], visual_style: '', budget_range: '', updated_at: new Date().toISOString() }),
  messages: () => ({ body: '', attachment_path: null, attachment_name: null, attachment_mime: null, quote_id: null, kind: 'text', read_at: null }),
  quotes: () => ({ status: 'enviada', currency: 'COP', conditions: '', services: [], client_feedback: null, responded_at: null }),
  templates: () => ({ format: '1080x1920', description: '', preview_url: null, file_path: null, editable_url: null, tags: [], is_published: false }),
  services: () => ({ description: '', icon: 'sparkles', sort_order: 0, active: true }),
  contact_messages: () => ({ handled: false }),
}

function insertRow(table: string, values: Row): Row {
  const row: Row = { id: uid(), created_at: new Date().toISOString(), ...(DEFAULTS[table]?.() ?? {}), ...values }
  T(table).push(row)
  emit(table, 'INSERT', row)
  if (table === 'design_requests') insertRow('request_status_history', { request_id: row.id, status: row.status, changed_by: state.session })
  if (table === 'messages') { const c = byId('conversations', row.conversation_id); if (c) { c.last_message_at = row.created_at; emit('conversations', 'UPDATE', c) } }
  if (table === 'quotes') {
    for (const o of T('quotes')) if (o.request_id === row.request_id && o.id !== row.id && ['enviada', 'cambios_solicitados'].includes(o.status)) { o.status = 'reemplazada'; emit('quotes', 'UPDATE', o) }
    const req = byId('design_requests', row.request_id)
    if (req) updateRow('design_requests', req, { status: 'esperando_aprobacion', designer_id: req.designer_id ?? row.designer_id })
    if (row.conversation_id) insertRow('messages', { conversation_id: row.conversation_id, sender_id: row.designer_id, quote_id: row.id, kind: 'quote', body: `Te envié una cotización: ${row.project_name}` })
  }
  return row
}

function updateRow(table: string, row: Row, patch: Row) {
  const before = row.status
  Object.assign(row, patch)
  if ('updated_at' in row || table === 'design_requests') row.updated_at = new Date().toISOString()
  if (table === 'design_requests' && patch.status && patch.status !== before) insertRow('request_status_history', { request_id: row.id, status: row.status, changed_by: state.session })
  emit(table, 'UPDATE', row)
}

/* ------------------------------ query builder ----------------------------- */
const EMBED = /(\w+):(\w+)(?:!(\w+))?\(([^)]*)\)/g
type Result = { data: any; error: { message: string } | null; count?: number | null }

class Query implements PromiseLike<Result> {
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select'
  private filters: ((r: Row) => boolean)[] = []
  private orders: { col: string; asc: boolean }[] = []
  private max?: number
  private mode?: 'single' | 'maybe'
  private cols = '*'
  private wantCount = false
  private head = false
  private payload: any
  private returning = false
  constructor(private table: string) {}

  select(cols = '*', opts?: { count?: string; head?: boolean }) {
    if (this.op === 'select') { this.cols = cols; this.wantCount = !!opts?.count; this.head = !!opts?.head } else { this.returning = true; this.cols = cols }
    return this
  }
  insert(v: Row | Row[]) { this.op = 'insert'; this.payload = v; return this }
  update(v: Row) { this.op = 'update'; this.payload = v; return this }
  delete() { this.op = 'delete'; return this }
  eq(c: string, v: unknown) { this.filters.push((r) => r[c] === v); return this }
  neq(c: string, v: unknown) { this.filters.push((r) => r[c] !== v); return this }
  is(c: string, v: unknown) { this.filters.push((r) => (r[c] ?? null) === v); return this }
  in(c: string, list: unknown[]) { this.filters.push((r) => list.includes(r[c])); return this }
  not(c: string, op: string, val: string) {
    if (op === 'in') { const list = val.replace(/[()]/g, '').split(','); this.filters.push((r) => !list.includes(String(r[c]))) }
    else if (op === 'is') this.filters.push((r) => (r[c] ?? null) !== null)
    return this
  }
  order(col: string, o: { ascending?: boolean } = {}) { this.orders.push({ col, asc: o.ascending ?? true }); return this }
  limit(n: number) { this.max = n; return this }
  single() { this.mode = 'single'; return this }
  maybeSingle() { this.mode = 'maybe'; return this }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return new Promise<Result>((res) => setTimeout(() => res(this.run()), 60)).then(ok, bad)
  }

  private matches() { return T(this.table).filter((r) => visible(this.table, r) && this.filters.every((f) => f(r))) }

  private project(r: Row): Row {
    const embeds = [...this.cols.matchAll(EMBED)]
    const plain = this.cols.replace(EMBED, '').split(',').map((s) => s.trim()).filter(Boolean)
    const out: Row = plain.includes('*') || plain.length === 0 ? { ...r } : Object.fromEntries(plain.map((c) => [c, r[c]]))
    for (const [, alias, target, fk, fields] of embeds) {
      const col = fk ? fk.replace(`${this.table}_`, '').replace(/_fkey$/, '') : `${alias}_id`
      const hit = byId(target!, r[col!])
      const pick = fields!.split(',').map((s) => s.trim())
      out[alias!] = hit ? (pick.includes('*') ? { ...hit } : Object.fromEntries(pick.map((f) => [f, hit[f]]))) : null
    }
    return out
  }

  private finish(rows: Row[]): Result {
    save()
    let list = rows
    for (const o of [...this.orders].reverse()) list = [...list].sort((a, b) => (a[o.col] > b[o.col] ? 1 : a[o.col] < b[o.col] ? -1 : 0) * (o.asc ? 1 : -1))
    if (this.max) list = list.slice(0, this.max)
    const data = list.map((r) => this.project(r))
    if (this.mode === 'single') return data[0] ? { data: data[0], error: null } : { data: null, error: { message: 'No se encontró el registro' } }
    if (this.mode === 'maybe') return { data: data[0] ?? null, error: null }
    return { data: this.head ? null : data, error: null, count: this.wantCount ? rows.length : null }
  }

  private run(): Result {
    try {
      if (this.op === 'select') return this.finish(this.matches())
      if (this.op === 'insert') {
        const rows = (Array.isArray(this.payload) ? this.payload : [this.payload]).map((v: Row) => insertRow(this.table, v))
        return this.returning ? this.finish(rows) : (save(), { data: null, error: null })
      }
      const hits = this.matches()
      if (this.op === 'update') {
        if (this.table === 'profiles' && 'role' in this.payload && !isAdmin()) return { data: null, error: { message: 'Solo un administrador puede cambiar roles' } }
        hits.forEach((r) => updateRow(this.table, r, this.payload))
      } else {
        state.tables[this.table] = T(this.table).filter((r) => !hits.includes(r))
        hits.forEach((r) => emit(this.table, 'DELETE', r))
      }
      return this.returning ? this.finish(hits) : (save(), { data: null, error: null })
    } catch (e) {
      return { data: null, error: { message: e instanceof Error ? e.message : 'Error en la demostración' } }
    }
  }
}

/* ------------------------------ RPC (funciones) --------------------------- */
function rpc(fn: string, a: Row): Result {
  const u = me()
  if (!u) return { data: null, error: { message: 'Debes iniciar sesión' } }
  const findConv = (client: string, designer: string, request: string | null) =>
    T('conversations').find((c) => c.client_id === client && c.designer_id === designer && (c.request_id ?? null) === request)
  const newConv = (client: string, designer: string, request: string | null) =>
    insertRow('conversations', { client_id: client, designer_id: designer, request_id: request, last_message_at: new Date().toISOString() })

  if (fn === 'start_conversation') {
    const req = a.p_request ?? null
    const c = findConv(u.id, a.p_designer, req) ?? newConv(u.id, a.p_designer, req)
    save(); return { data: c.id, error: null }
  }
  if (fn === 'contact_request_client') {
    if (!isStaff()) return { data: null, error: { message: 'Solo el equipo de diseño puede hacer esto' } }
    const r = byId('design_requests', a.p_request)
    if (!r) return { data: null, error: { message: 'Solicitud no encontrada' } }
    if (!r.designer_id) updateRow('design_requests', r, { designer_id: u.id, status: r.status === 'recibida' ? 'en_revision' : r.status })
    const c = findConv(r.client_id, u.id, r.id) ?? newConv(r.client_id, u.id, r.id)
    save(); return { data: c.id, error: null }
  }
  if (fn === 'respond_quote') {
    const q = byId('quotes', a.p_quote)
    if (!q || q.client_id !== u.id) return { data: null, error: { message: 'Solo el cliente puede responder esta cotización' } }
    if (q.status !== 'enviada') return { data: null, error: { message: 'Esta cotización ya fue respondida' } }
    const map: Record<string, [string, string, string]> = {
      aceptar: ['aceptada', 'en_desarrollo', 'aceptó la cotización'],
      rechazar: ['rechazada', 'en_revision', 'rechazó la cotización'],
      cambios: ['cambios_solicitados', 'en_revision', 'pidió cambios a la cotización'],
    }
    const [qs, rs, label] = map[a.p_action] ?? []
    if (!qs) return { data: null, error: { message: 'Acción no válida' } }
    updateRow('quotes', q, { status: qs, client_feedback: a.p_feedback ?? null, responded_at: new Date().toISOString() })
    const req = byId('design_requests', q.request_id)
    if (req) updateRow('design_requests', req, { status: rs })
    if (q.conversation_id) insertRow('messages', { conversation_id: q.conversation_id, sender_id: u.id, quote_id: q.id, kind: 'system', body: `El cliente ${label}${a.p_feedback ? `: ${a.p_feedback}` : ''}` })
    save(); return { data: q, error: null }
  }
  return { data: null, error: { message: `Función ${fn} no disponible en la demostración` } }
}

/* ---------------------------------- auth ---------------------------------- */
type AuthCb = (event: string, session: any) => void
const authListeners = new Set<AuthCb>()
const sessionFor = (id: string | null) => {
  if (!id) return null
  const acc = DEMO_ACCOUNTS.find((a) => a.id === id)
  return { access_token: 'demo', user: { id, email: acc?.email ?? `${id}@krea.demo` } }
}
function setSession(id: string | null) {
  state.session = id; save()
  const s = sessionFor(id)
  authListeners.forEach((cb) => setTimeout(() => cb(id ? 'SIGNED_IN' : 'SIGNED_OUT', s), 0))
  return s
}

const auth = {
  getSession: async () => ({ data: { session: sessionFor(state.session) }, error: null }),
  onAuthStateChange: (cb: AuthCb) => { authListeners.add(cb); return { data: { subscription: { unsubscribe: () => authListeners.delete(cb) } } } },
  signInWithPassword: async ({ email }: { email: string; password: string }) => {
    const acc = DEMO_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase())
      ?? (state.tables as any).__accounts?.find((a: Row) => a.email === email.trim().toLowerCase())
    if (!acc) return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } }
    const s = setSession(acc.id)
    return { data: { user: s!.user, session: s }, error: null }
  },
  signUp: async ({ email, options }: { email: string; password: string; options?: { data?: Row } }) => {
    const id = uid()
    const meta = options?.data ?? {}
    T('profiles').push({ id, role: 'client', full_name: meta.full_name ?? '', business_name: meta.business_name || null, phone: meta.phone || null, avatar_url: null, bio: null, specialties: [], availability: 'disponible', created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    ;((state.tables as any).__accounts ??= []).push({ email: email.trim().toLowerCase(), id })
    const s = setSession(id)
    return { data: { user: s!.user, session: s }, error: null }
  },
  signOut: async () => { setSession(null); return { error: null } },
  resetPasswordForEmail: async () => ({ data: {}, error: null }),
  updateUser: async () => ({ data: {}, error: null }),
}

/* -------------------------------- storage --------------------------------- */
function readAsDataUrl(file: File) {
  return new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => res(''); fr.readAsDataURL(file) })
}
const fileUrl = (path: string) => state.files[path] ?? memFiles[path] ?? ''
const storage = {
  from: () => ({
    upload: async (path: string, file: File) => {
      if (file.size < 700_000) state.files[path] = await readAsDataUrl(file)
      else memFiles[path] = URL.createObjectURL(file)
      save(); return { data: { path }, error: null }
    },
    createSignedUrl: async (path: string) => ({ data: { signedUrl: fileUrl(path) }, error: null }),
    createSignedUrls: async (paths: string[]) => ({ data: paths.map((path) => ({ path, signedUrl: fileUrl(path), error: null })), error: null }),
    getPublicUrl: (path: string) => ({ data: { publicUrl: fileUrl(path) } }),
    remove: async (paths: string[]) => { paths.forEach((p) => { delete state.files[p] }); save(); return { data: null, error: null } },
  }),
}

/* --------------------------------- cliente -------------------------------- */
export function createDemoClient() {
  return {
    from: (table: string) => new Query(table),
    rpc: (fn: string, args: Row) => new Promise<Result>((res) => setTimeout(() => res(rpc(fn, args)), 80)),
    auth,
    storage,
    channel: () => {
      const listeners: Listener[] = []
      const ch = {
        on: (_type: string, opts: { event: string; table: string; filter?: string }, cb: Listener['cb']) => { listeners.push({ ...opts, cb }); return ch },
        subscribe: () => { channels.set(ch, listeners); return ch },
      }
      return ch
    },
    removeChannel: async (ch: object) => { channels.delete(ch); return 'ok' },
  }
}

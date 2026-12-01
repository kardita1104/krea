import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Plus, Trash2, Search } from 'lucide-react'
import { db, errorMessage, uploadPublic, BUCKET_TEMPLATES } from '../../lib/supabase'
import { listRequests } from '../../lib/api'
import type { ContactMessage, DesignRequest, Profile, Quote, RequestStatus, Role, Service, Template, TemplateCategory } from '../../lib/types'
import { REQUEST_STATUS, ROLES, STATUS_FLOW, TEMPLATE_CATEGORIES } from '../../lib/constants'
import { dateShort, money } from '../../lib/format'
import { AppShell, PageTitle } from '../../components/app/AppShell'
import { Avatar } from '../../components/ui/Avatar'
import { Alert } from '../../components/ui/Alert'
import { Spinner } from '../../components/ui/Spinner'
import { Empty } from '../../components/ui/Empty'
import { QuoteBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { ServiceIcon } from '../../components/ui/ServiceIcon'
import { TemplateArt } from '../../components/templates/TemplateArt'

function useLoad<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const reload = useCallback(() => { fn().then(setData).catch((e) => setError(errorMessage(e))) }, [fn])
  useEffect(reload, [reload])
  return { data, error, setError, reload }
}

const Loading = () => <div className="grid place-items-center py-16"><Spinner /></div>

/* ----------------------------------------------------------------- Resumen */
export function AdminHome() {
  const fn = useCallback(async () => {
    const count = async (table: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      let q = db().from(table).select('*', { count: 'exact', head: true })
      if (f) q = f(q)
      const { count: c } = await q
      return c ?? 0
    }
    return {
      clientes: await count('profiles', (q) => q.eq('role', 'client')),
      disenadores: await count('profiles', (q) => q.eq('role', 'designer')),
      nuevas: await count('design_requests', (q) => q.eq('status', 'recibida')),
      activos: await count('design_requests', (q) => q.not('status', 'in', '(finalizado,cancelado,recibida)')),
      finalizados: await count('design_requests', (q) => q.eq('status', 'finalizado')),
      cotizaciones: await count('quotes', (q) => q.eq('status', 'enviada')),
      plantillas: await count('templates'),
      contacto: await count('contact_messages', (q) => q.eq('handled', false)),
    }
  }, [])
  const { data, error } = useLoad(fn)
  const tiles: [string, keyof NonNullable<typeof data>, string][] = [
    ['Solicitudes nuevas', 'nuevas', '/admin/solicitudes'], ['Proyectos activos', 'activos', '/admin/solicitudes'],
    ['Cotizaciones pendientes', 'cotizaciones', '/admin/cotizaciones'], ['Finalizados', 'finalizados', '/admin/solicitudes'],
    ['Clientes', 'clientes', '/admin/usuarios'], ['Diseñadores', 'disenadores', '/admin/usuarios'],
    ['Plantillas', 'plantillas', '/admin/plantillas'], ['Mensajes de contacto sin atender', 'contacto', '/admin/contacto'],
  ]
  return (
    <AppShell>
      <PageTitle kicker="panel administrativo" title={<>Todo <span className="text-krea">KREA</span></>} />
      {error && <Alert>{error}</Alert>}
      {!data ? <Loading /> : (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tiles.map(([label, key, to], i) => (
            <li key={key}>
              <Link to={to} className={`block rounded-[28px] p-5 transition hover:-translate-y-1 ${i < 2 ? 'bg-krea text-white' : 'card'}`}>
                <p className="display text-5xl">{data[key]}</p>
                <p className={`mt-2 text-sm font-bold ${i < 2 ? 'text-white/90' : 'text-tinta/75'}`}>{label}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}

/* ---------------------------------------------------------------- Usuarios */
export function AdminUsers() {
  const fn = useCallback(async () => {
    const { data, error } = await db().from('profiles').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Profile[]
  }, [])
  const { data, error, setError, reload } = useLoad(fn)
  const [role, setRole] = useState<Role | 'all'>('all')
  const [q, setQ] = useState('')
  const list = useMemo(() => (data ?? []).filter((p) => (role === 'all' || p.role === role) && (`${p.full_name} ${p.business_name ?? ''}`).toLowerCase().includes(q.toLowerCase())), [data, role, q])

  async function changeRole(p: Profile, r: Role) {
    if (!confirm(`¿Cambiar el rol de ${p.full_name || 'este usuario'} a ${ROLES[r]}?`)) return
    const { error } = await db().from('profiles').update({ role: r }).eq('id', p.id)
    if (error) setError(errorMessage(error)); else reload()
  }

  return (
    <AppShell>
      <PageTitle kicker="clientes, diseñadores y admins" title={<>Usua<span className="text-krea">rios</span></>} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-krea-deep" aria-hidden="true" />
          <label htmlFor="u-q" className="sr-only">Buscar usuario</label>
          <input id="u-q" className="field pl-12" placeholder="Buscar por nombre o negocio" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="flex gap-2" role="group" aria-label="Filtrar por rol">
          {(['all', 'client', 'designer', 'admin'] as const).map((r) => <button key={r} className="chip" aria-pressed={role === r} onClick={() => setRole(r)}>{r === 'all' ? 'Todos' : ROLES[r]}</button>)}
        </div>
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!data ? <Loading /> : list.length === 0 ? <Empty title="Sin resultados" /> : (
        <ul className="card divide-y-2 divide-rosa-50">
          {list.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <Avatar name={p.full_name} url={p.avatar_url} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{p.full_name || 'Sin nombre'}</p>
                <p className="truncate text-xs text-tinta/60">{p.business_name || '—'} · {p.phone || 'sin teléfono'} · desde {dateShort(p.created_at)}</p>
              </div>
              <label className="flex items-center gap-2 text-sm font-bold"><span className="sr-only">Rol de {p.full_name}</span>
                <select className="field min-h-11 w-auto py-2" value={p.role} onChange={(e) => changeRole(p, e.target.value as Role)}>
                  {(Object.keys(ROLES) as Role[]).map((r) => <option key={r} value={r}>{ROLES[r]}</option>)}
                </select>
              </label>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-tinta/60">Para eliminar una cuenta por completo usa Supabase → Authentication → Users (requiere la clave de servicio, que nunca debe ir en el navegador).</p>
    </AppShell>
  )
}

/* ------------------------------------------------------ Solicitudes/proyectos */
export function AdminRequests() {
  const fn = useCallback(async () => {
    const [reqs, designers] = await Promise.all([
      listRequests(),
      db().from('profiles').select('id,full_name').in('role', ['designer', 'admin']).then(({ data }) => (data ?? []) as Pick<Profile, 'id' | 'full_name'>[]),
    ])
    return { reqs, designers }
  }, [])
  const { data, error, setError, reload } = useLoad(fn)
  const [status, setStatus] = useState<RequestStatus | 'all'>('all')

  async function patch(r: DesignRequest, values: Partial<DesignRequest>) {
    const { error } = await db().from('design_requests').update(values).eq('id', r.id)
    if (error) setError(errorMessage(error)); else reload()
  }
  async function remove(r: DesignRequest) {
    if (!confirm(`¿Eliminar la solicitud de ${r.business_name}? Se borrarán sus mensajes vinculados y cotizaciones.`)) return
    const { error } = await db().from('design_requests').delete().eq('id', r.id)
    if (error) setError(errorMessage(error)); else reload()
  }

  const list = (data?.reqs ?? []).filter((r) => status === 'all' || r.status === status)
  return (
    <AppShell>
      <PageTitle kicker="solicitudes y proyectos" title={<>Proyec<span className="text-krea">tos</span></>} />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filtrar por estado">
        <button className="chip shrink-0" aria-pressed={status === 'all'} onClick={() => setStatus('all')}>Todos</button>
        {[...STATUS_FLOW, 'cancelado' as const].map((s) => <button key={s} className="chip shrink-0" aria-pressed={status === s} onClick={() => setStatus(s)}>{REQUEST_STATUS[s].label}</button>)}
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!data ? <Loading /> : list.length === 0 ? <Empty title="No hay solicitudes en este estado" /> : (
        <ul className="grid gap-4">
          {list.map((r) => (
            <li key={r.id} className="card grid gap-4 p-5 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-center">
              <div className="min-w-0">
                <Link to={`/proyectos/${r.id}`} className="text-lg font-black uppercase italic hover:text-krea-deep">{r.business_name}</Link>
                <p className="truncate text-xs text-tinta/60">{r.client?.full_name} · {dateShort(r.created_at)}</p>
                <div className="mt-1"><StatusBadge status={r.status} /></div>
              </div>
              <label className="text-xs font-bold">Estado
                <select className="field mt-1 min-h-11 py-2" value={r.status} onChange={(e) => patch(r, { status: e.target.value as RequestStatus })}>
                  {[...STATUS_FLOW, 'cancelado' as const].map((s) => <option key={s} value={s}>{REQUEST_STATUS[s].label}</option>)}
                </select></label>
              <label className="text-xs font-bold">Diseñador
                <select className="field mt-1 min-h-11 py-2" value={r.designer_id ?? ''} onChange={(e) => patch(r, { designer_id: e.target.value || null })}>
                  <option value="">Sin asignar</option>
                  {data.designers.map((d) => <option key={d.id} value={d.id}>{d.full_name || d.id.slice(0, 8)}</option>)}
                </select></label>
              <button onClick={() => remove(r)} className="grid size-11 place-items-center rounded-full text-krea-deep hover:bg-rosa-50" aria-label={`Eliminar solicitud de ${r.business_name}`}><Trash2 className="size-5" /></button>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}

/* ------------------------------------------------------------ Cotizaciones */
export function AdminQuotes() {
  const fn = useCallback(async () => {
    const { data, error } = await db().from('quotes').select('*, request:design_requests(business_name), designer:profiles!quotes_designer_id_fkey(full_name)').order('created_at', { ascending: false })
    if (error) throw error
    return data as (Quote & { request: { business_name: string } | null; designer: { full_name: string } | null })[]
  }, [])
  const { data, error } = useLoad(fn)
  return (
    <AppShell>
      <PageTitle kicker="propuestas enviadas" title={<>Cotiza<span className="text-krea">ciones</span></>} />
      {error && <Alert>{error}</Alert>}
      {!data ? <Loading /> : data.length === 0 ? <Empty title="Aún no hay cotizaciones" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead><tr className="border-b-2 border-rosa-50 text-xs uppercase tracking-wide text-tinta/60">
              <th className="p-4">Proyecto</th><th className="p-4">Negocio</th><th className="p-4">Diseñador</th><th className="p-4">Precio</th><th className="p-4">Entrega</th><th className="p-4">Estado</th><th className="p-4">Fecha</th>
            </tr></thead>
            <tbody className="divide-y-2 divide-rosa-50">
              {data.map((q) => (
                <tr key={q.id}>
                  <td className="p-4 font-bold"><Link to={`/proyectos/${q.request_id}`} className="hover:text-krea-deep">{q.project_name}</Link></td>
                  <td className="p-4">{q.request?.business_name}</td>
                  <td className="p-4">{q.designer?.full_name}</td>
                  <td className="p-4 font-bold">{money(Number(q.price), q.currency)}</td>
                  <td className="p-4">{q.delivery_days} días</td>
                  <td className="p-4"><QuoteBadge status={q.status} /></td>
                  <td className="p-4">{dateShort(q.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  )
}

/* -------------------------------------------------------------- Plantillas */
export function AdminTemplates() {
  const fn = useCallback(async () => {
    const { data, error } = await db().from('templates').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Template[]
  }, [])
  const { data, error, setError, reload } = useLoad(fn)
  const [busy, setBusy] = useState(false)
  const [formKey, setFormKey] = useState(0)

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true); setError('')
    try {
      const preview = f.get('preview') as File
      const file = f.get('file') as File
      const previewUp = preview?.size ? await uploadPublic(BUCKET_TEMPLATES, 'previews', preview) : null
      const fileUp = file?.size ? await uploadPublic(BUCKET_TEMPLATES, 'files', file) : null
      const { error } = await db().from('templates').insert({
        title: String(f.get('title')), category: f.get('category'), format: String(f.get('format')),
        description: String(f.get('description') || ''), tags: String(f.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean),
        editable_url: String(f.get('editable_url') || '') || null, preview_url: previewUp?.publicUrl ?? null, file_path: fileUp?.path ?? null,
        is_published: f.get('is_published') === 'on',
      })
      if (error) throw error
      setFormKey((k) => k + 1); reload()
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }
  async function toggle(t: Template) {
    const { error } = await db().from('templates').update({ is_published: !t.is_published }).eq('id', t.id)
    if (error) setError(errorMessage(error)); else reload()
  }
  async function remove(t: Template) {
    if (!confirm(`¿Eliminar la plantilla “${t.title}”?`)) return
    const paths = [t.file_path, t.preview_url?.split(`/${BUCKET_TEMPLATES}/`)[1]].filter(Boolean) as string[]
    if (paths.length) await db().storage.from(BUCKET_TEMPLATES).remove(paths)
    const { error } = await db().from('templates').delete().eq('id', t.id)
    if (error) setError(errorMessage(error)); else reload()
  }

  return (
    <AppShell>
      <PageTitle kicker="biblioteca" title={<>Planti<span className="text-krea">llas</span></>} />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form key={formKey} onSubmit={create} className="card grid h-fit gap-3 p-5">
          <h2 className="text-xl font-black uppercase italic">Nueva plantilla</h2>
          <div><label className="field-label" htmlFor="t-title">Título</label><input id="t-title" name="title" required className="field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="field-label" htmlFor="t-cat">Categoría</label>
              <select id="t-cat" name="category" className="field">{(Object.keys(TEMPLATE_CATEGORIES) as TemplateCategory[]).map((c) => <option key={c} value={c}>{TEMPLATE_CATEGORIES[c]}</option>)}</select></div>
            <div><label className="field-label" htmlFor="t-format">Formato</label>
              <select id="t-format" name="format" className="field"><option>1080x1920</option><option>1080x1080</option><option>1080x1350</option><option>A4</option></select></div>
          </div>
          <div><label className="field-label" htmlFor="t-desc">Descripción</label><textarea id="t-desc" name="description" rows={2} className="field" /></div>
          <div><label className="field-label" htmlFor="t-tags">Etiquetas (separadas por comas)</label><input id="t-tags" name="tags" className="field" /></div>
          <div><label className="field-label" htmlFor="t-prev">Imagen de vista previa</label><input id="t-prev" name="preview" type="file" accept="image/*" className="text-sm" /></div>
          <div><label className="field-label" htmlFor="t-file">Archivo descargable (PSD, AI, PDF, ZIP…)</label><input id="t-file" name="file" type="file" className="text-sm" /></div>
          <div><label className="field-label" htmlFor="t-edit">Enlace editable (Canva / Figma, opcional)</label><input id="t-edit" name="editable_url" type="url" className="field" /></div>
          <label className="flex min-h-11 items-center gap-3 font-bold"><input type="checkbox" name="is_published" className="size-5 accent-krea" /> Publicar de inmediato</label>
          <button className="btn btn-primary" disabled={busy}><Plus className="size-5" aria-hidden="true" /> {busy ? 'Subiendo…' : 'Crear plantilla'}</button>
        </form>

        {!data ? <Loading /> : data.length === 0 ? <Empty title="La biblioteca está vacía">Crea la primera plantilla. Mientras tanto, la página pública muestra muestras de estilo.</Empty> : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {data.map((t, i) => (
              <li key={t.id} className="card p-3">
                <div className={t.is_published ? '' : 'opacity-50'}><TemplateArt t={t} index={i} /></div>
                <p className="mt-2 truncate text-sm font-bold">{t.title}</p>
                <p className="text-xs text-tinta/60">{TEMPLATE_CATEGORIES[t.category]}</p>
                <div className="mt-2 flex gap-1">
                  <button onClick={() => toggle(t)} className="grid size-10 place-items-center rounded-full hover:bg-rosa-50" aria-label={t.is_published ? 'Ocultar' : 'Publicar'} title={t.is_published ? 'Ocultar' : 'Publicar'}>
                    {t.is_published ? <Eye className="size-5 text-krea-deep" /> : <EyeOff className="size-5" />}
                  </button>
                  <button onClick={() => remove(t)} className="grid size-10 place-items-center rounded-full hover:bg-rosa-50" aria-label="Eliminar"><Trash2 className="size-5 text-krea-deep" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  )
}

/* --------------------------------------------------------------- Servicios */
const ICONS = ['pen-tool', 'palette', 'book-open', 'utensils', 'qr-code', 'instagram', 'megaphone', 'rocket', 'bike', 'wine', 'sparkles']

export function AdminServices() {
  const fn = useCallback(async () => {
    const { data, error } = await db().from('services').select('*').order('sort_order')
    if (error) throw error
    return data as Service[]
  }, [])
  const { data, error, setError, reload } = useLoad(fn)

  async function save(e: FormEvent<HTMLFormElement>, s?: Service) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const values = {
      name: String(f.get('name')), description: String(f.get('description')), icon: String(f.get('icon')),
      sort_order: Number(f.get('sort_order')), active: f.get('active') === 'on',
      ...(s ? {} : { slug: String(f.get('name')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }),
    }
    const { error } = s ? await db().from('services').update(values).eq('id', s.id) : await db().from('services').insert(values)
    if (error) setError(errorMessage(error)); else { reload(); if (!s) e.currentTarget.reset() }
  }

  const Row = ({ s }: { s?: Service }) => (
    <form onSubmit={(e) => save(e, s)} className="card grid gap-3 p-4 md:grid-cols-[auto_1fr_2fr_auto_auto_auto] md:items-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-krea text-white"><ServiceIcon name={s?.icon ?? 'sparkles'} className="size-5" /></span>
      <label className="text-xs font-bold"><span className="sr-only">Nombre</span><input name="name" required defaultValue={s?.name} placeholder="Nombre del servicio" className="field" /></label>
      <label className="text-xs font-bold"><span className="sr-only">Descripción</span><input name="description" defaultValue={s?.description} placeholder="Descripción corta" className="field" /></label>
      <div className="flex gap-2">
        <label><span className="sr-only">Ícono</span><select name="icon" defaultValue={s?.icon ?? 'sparkles'} className="field w-36">{ICONS.map((i) => <option key={i}>{i}</option>)}</select></label>
        <label><span className="sr-only">Orden</span><input name="sort_order" type="number" defaultValue={s?.sort_order ?? (data?.length ?? 0) + 1} className="field w-20" /></label>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input type="checkbox" name="active" defaultChecked={s?.active ?? true} className="size-5 accent-krea" /> Activo</label>
      <button className="btn btn-primary btn-sm">{s ? 'Guardar' : 'Agregar'}</button>
    </form>
  )

  return (
    <AppShell>
      <PageTitle kicker="lo que ofrecemos" title={<>Servi<span className="text-krea">cios</span></>} />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!data ? <Loading /> : (
        <div className="grid gap-3">
          {data.map((s) => <Row key={s.id} s={s} />)}
          <h2 className="mt-6 text-xl font-black uppercase italic">Agregar servicio</h2>
          <Row />
        </div>
      )}
    </AppShell>
  )
}

/* ---------------------------------------------------------------- Contacto */
export function AdminContact() {
  const fn = useCallback(async () => {
    const { data, error } = await db().from('contact_messages').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as ContactMessage[]
  }, [])
  const { data, error, setError, reload } = useLoad(fn)
  async function toggle(m: ContactMessage) {
    const { error } = await db().from('contact_messages').update({ handled: !m.handled }).eq('id', m.id)
    if (error) setError(errorMessage(error)); else reload()
  }
  return (
    <AppShell>
      <PageTitle kicker="formulario de la página" title={<>Conta<span className="text-krea">cto</span></>} />
      {error && <Alert>{error}</Alert>}
      {!data ? <Loading /> : data.length === 0 ? <Empty title="Sin mensajes" /> : (
        <ul className="grid gap-3">
          {data.map((m) => (
            <li key={m.id} className={`card p-5 ${m.handled ? 'opacity-60' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-black">{m.name} <span className="font-medium text-tinta/60">· {m.business || 'sin negocio'}</span></p>
                <span className="text-xs text-tinta/60">{dateShort(m.created_at)}</span>
              </div>
              <a href={`mailto:${m.email}`} className="text-sm font-bold text-krea-deep underline">{m.email}</a>
              <p className="mt-2 whitespace-pre-line text-sm">{m.message}</p>
              <button onClick={() => toggle(m)} className="btn btn-ghost btn-sm mt-3">{m.handled ? 'Marcar pendiente' : 'Marcar atendido'}</button>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Receipt } from 'lucide-react'
import { useAuth } from '../../auth/AuthProvider'
import { contactClient, getRequest, listQuotes, startConversation } from '../../lib/api'
import { db, errorMessage, supabase } from '../../lib/supabase'
import type { DesignRequest, Quote, RequestStatus } from '../../lib/types'
import { BUSINESS_TYPES, DEFAULT_SERVICES, REQUEST_STATUS, STATUS_FLOW } from '../../lib/constants'
import { dateShort } from '../../lib/format'
import { AppShell } from '../../components/app/AppShell'
import { StatusTimeline } from '../../components/app/StatusTimeline'
import { QuoteCard } from '../../components/app/QuoteCard'
import { QuoteForm } from '../../components/app/QuoteForm'
import { FilesPanel } from '../../components/app/FilesPanel'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Avatar } from '../../components/ui/Avatar'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Empty } from '../../components/ui/Empty'

export default function ProjectDetail() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [r, setR] = useState<DesignRequest | null | undefined>(undefined)
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const staff = profile?.role === 'designer' || profile?.role === 'admin'

  const load = useCallback(async () => {
    try {
      const [req, qs] = await Promise.all([getRequest(id), listQuotes({ requestId: id })])
      setR(req); setQuotes(qs)
    } catch (e) { setError(errorMessage(e)); setR(null) }
  }, [id])

  useEffect(() => { void load() }, [load])

  // Cambios en vivo: estado del proyecto y cotizaciones
  useEffect(() => {
    if (!supabase) return
    const ch = supabase.channel(`proyecto-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'design_requests', filter: `id=eq.${id}` }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'quotes', filter: `request_id=eq.${id}` }, () => void load())
      .subscribe()
    return () => { void supabase!.removeChannel(ch) }
  }, [id, load])

  async function chat() {
    if (!r) return
    setBusy(true); setError('')
    try {
      const conv = staff ? await contactClient(r.id) : await startConversation(r.designer_id!, r.id)
      navigate(`/mensajes/${conv}`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }

  async function updateStatus(status: RequestStatus) {
    setError('')
    const { error } = await db().from('design_requests').update({ status }).eq('id', id)
    if (error) setError(errorMessage(error)); else void load()
  }

  async function takeRequest() {
    if (!profile) return
    const { error } = await db().from('design_requests').update({ designer_id: profile.id, status: r?.status === 'recibida' ? 'en_revision' : r?.status }).eq('id', id)
    if (error) setError(errorMessage(error)); else void load()
  }

  if (r === undefined) return <AppShell><div className="grid place-items-center py-20"><Spinner label="Cargando proyecto" /></div></AppShell>
  if (r === null) return <AppShell><Empty title="Proyecto no encontrado" action={<Link to="/" className="btn btn-ghost btn-sm">Volver</Link>}>Puede que no tengas acceso a este proyecto.</Empty></AppShell>

  const back = profile?.role === 'client' ? '/cliente' : profile?.role === 'admin' ? '/admin/solicitudes' : '/disenador'

  return (
    <AppShell>
      <Link to={back} className="mb-4 inline-flex min-h-11 items-center gap-2 font-bold text-krea-deep"><ArrowLeft className="size-5" aria-hidden="true" /> Volver</Link>

      {params.get('nuevo') && (
        <div className="mb-6"><Alert kind="ok">¡Solicitud enviada! El equipo ya la puede ver. Te avisaremos por chat cuando un diseñador la tome.</Alert></div>
      )}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-tinta/60">{BUSINESS_TYPES[r.business_type]} · creado {dateShort(r.created_at)}</p>
          <h1 className="display mt-1 text-[clamp(2.4rem,6vw,4rem)]">{r.business_name}</h1>
        </div>
        <StatusBadge status={r.status} />
      </header>

      <div className="card mt-6 p-5 sm:p-6"><StatusTimeline status={r.status} /></div>

      {error && <div className="mt-4"><Alert>{error}</Alert></div>}

      {/* Acciones */}
      <div className="mt-6 flex flex-wrap gap-3">
        {staff ? (
          <>
            {!r.designer_id && <button className="btn btn-primary" onClick={takeRequest}>Tomar esta solicitud</button>}
            <button className="btn btn-primary" onClick={chat} disabled={busy}><MessageCircle className="size-5" aria-hidden="true" /> Contactar al cliente</button>
            <button className="btn btn-ghost" onClick={() => setQuoteOpen(true)}><Receipt className="size-5" aria-hidden="true" /> Enviar cotización</button>
            <label className="flex items-center gap-2">
              <span className="text-sm font-bold">Estado:</span>
              <select className="field min-h-11 w-auto py-2" value={r.status} onChange={(e) => updateStatus(e.target.value as RequestStatus)}>
                {[...STATUS_FLOW, 'cancelado' as const].map((s) => <option key={s} value={s}>{REQUEST_STATUS[s].label}</option>)}
              </select>
            </label>
          </>
        ) : r.designer_id ? (
          <button className="btn btn-primary" onClick={chat} disabled={busy}><MessageCircle className="size-5" aria-hidden="true" /> Hablar con mi diseñador</button>
        ) : (
          <p className="rounded-2xl bg-rosa-50 px-4 py-3 text-sm">Un diseñador revisará tu solicitud muy pronto. Mientras tanto puedes <Link to="/disenadores" className="font-bold text-krea-deep underline">escribirle a alguien del equipo</Link>.</p>
        )}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <div className="grid content-start gap-6">
          <section className="card p-5 sm:p-6" aria-labelledby="det">
            <h2 id="det" className="text-xl font-black uppercase italic">Detalles de la solicitud</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Item k="Productos" v={r.products || '—'} />
              <Item k="Servicios" v={r.services.map((s) => DEFAULT_SERVICES.find((x) => x.slug === s)?.name ?? s).join(', ')} />
              <Item k="¿Tiene logotipo?" v={r.has_logo ? 'Sí' : 'No'} />
              <Item k="¿Identidad definida?" v={r.has_identity ? 'Sí' : 'No'} />
              <Item k="Estilo buscado" v={r.visual_style || '—'} />
              <Item k="Presupuesto" v={r.budget_range || '—'} />
              <div className="sm:col-span-2"><Item k="La idea" v={r.description} /></div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-6 border-t-2 border-rosa-50 pt-4">
              {r.client && staff && <Person label="Cliente" name={r.client.full_name} url={r.client.avatar_url} extra={r.client.phone} />}
              {r.designer && <Person label="Diseñador" name={r.designer.full_name} url={r.designer.avatar_url} />}
            </div>
          </section>
          <div className="card p-5 sm:p-6"><FilesPanel requestId={r.id} /></div>
        </div>

        <section aria-labelledby="cot" className="grid content-start gap-4">
          <h2 id="cot" className="text-xl font-black uppercase italic">Cotizaciones</h2>
          {quotes.length === 0 ? (
            <p className="rounded-2xl bg-rosa-50 p-4 text-sm">{staff ? 'Aún no has enviado una cotización para este proyecto.' : 'Tu diseñador te enviará aquí una propuesta personalizada.'}</p>
          ) : quotes.map((q) => <QuoteCard key={q.id} quote={q} onChange={load} />)}
        </section>
      </div>

      {quoteOpen && <QuoteForm clientId={r.client_id} requestId={r.id} onClose={() => setQuoteOpen(false)} onSent={load} />}
    </AppShell>
  )
}

function Item({ k, v }: { k: string; v: string }) {
  return <div><dt className="text-xs font-bold uppercase tracking-wide text-tinta/60">{k}</dt><dd className="mt-1 whitespace-pre-line">{v}</dd></div>
}
function Person({ label, name, url, extra }: { label: string; name: string; url: string | null; extra?: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={name} url={url} size={40} />
      <div><p className="text-xs font-bold uppercase text-tinta/60">{label}</p><p className="font-bold">{name}</p>{extra && <p className="text-sm text-tinta/70">{extra}</p>}</div>
    </div>
  )
}

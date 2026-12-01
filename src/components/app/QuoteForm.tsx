import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { DEFAULT_SERVICES } from '../../lib/constants'
import { db, errorMessage } from '../../lib/supabase'
import type { DesignRequest } from '../../lib/types'
import { useAuth } from '../../auth/AuthProvider'
import { Alert } from '../ui/Alert'

const DEFAULT_CONDITIONS = `• 50% de anticipo para iniciar y 50% contra entrega.
• Incluye 2 rondas de ajustes sobre la propuesta elegida.
• Entrega de archivos finales en PNG, JPG, PDF y editable.
• El tiempo de entrega corre desde la confirmación del anticipo.`

/** Formulario del diseñador para enviar una cotización personalizada. */
export function QuoteForm({ clientId, conversationId, requestId, onClose, onSent }: {
  clientId: string; conversationId?: string | null; requestId?: string | null; onClose: () => void; onSent?: () => void
}) {
  const { profile } = useAuth()
  const ref = useRef<HTMLDialogElement>(null)
  const [requests, setRequests] = useState<DesignRequest[]>([])
  const [reqId, setReqId] = useState(requestId ?? '')
  const [services, setServices] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { ref.current?.showModal() }, [])
  useEffect(() => {
    db().from('design_requests').select('*').eq('client_id', clientId).not('status', 'in', '(finalizado,cancelado)').order('created_at', { ascending: false })
      .then(({ data }) => {
        const list = (data as DesignRequest[]) ?? []
        setRequests(list)
        const r = list.find((x) => x.id === (requestId ?? list[0]?.id))
        if (r) { setReqId(r.id); setServices(r.services) }
      })
  }, [clientId, requestId])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!profile) return
    if (!reqId) { setError('El cliente no tiene una solicitud activa. Pídele que llene el formulario de solicitud primero.'); return }
    const f = new FormData(e.currentTarget)
    setBusy(true); setError('')
    const { error } = await db().from('quotes').insert({
      request_id: reqId, conversation_id: conversationId ?? null, designer_id: profile.id, client_id: clientId,
      project_name: String(f.get('project_name')), description: String(f.get('description')), services,
      price: Number(f.get('price')), delivery_days: Number(f.get('delivery_days')), conditions: String(f.get('conditions')),
    })
    setBusy(false)
    if (error) { setError(errorMessage(error)); return }
    onSent?.(); ref.current?.close()
  }

  const req = requests.find((r) => r.id === reqId)

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto max-h-[92vh] w-[min(94vw,680px)] rounded-[32px] p-0 backdrop:bg-krea-deep/50" aria-labelledby="qf-title">
      <form onSubmit={submit} className="grid gap-4 p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <h2 id="qf-title" className="display text-4xl">Nueva <span className="text-krea">cotización</span></h2>
          <button type="button" onClick={() => ref.current?.close()} className="grid size-11 place-items-center rounded-full bg-rosa text-krea-deep" aria-label="Cerrar"><X className="size-5" /></button>
        </div>
        <div>
          <label className="field-label" htmlFor="qf-req">Solicitud</label>
          <select id="qf-req" className="field" value={reqId} onChange={(e) => { setReqId(e.target.value); setServices(requests.find((r) => r.id === e.target.value)?.services ?? []) }} required>
            {requests.length === 0 && <option value="">Sin solicitudes activas</option>}
            {requests.map((r) => <option key={r.id} value={r.id}>{r.business_name} · {new Date(r.created_at).toLocaleDateString('es-CO')}</option>)}
          </select>
        </div>
        <div><label className="field-label" htmlFor="qf-name">Nombre del proyecto</label>
          <input id="qf-name" name="project_name" required className="field" defaultValue={req ? `Identidad ${req.business_name}` : ''} key={reqId} /></div>
        <div><label className="field-label" htmlFor="qf-desc">Descripción del trabajo</label>
          <textarea id="qf-desc" name="description" required rows={4} className="field" placeholder="Qué vas a entregar, cuántas propuestas, formatos…" /></div>
        <fieldset>
          <legend className="field-label">Servicios incluidos</legend>
          <div className="flex flex-wrap gap-2">
            {DEFAULT_SERVICES.map((s) => (
              <button type="button" key={s.slug} className="chip" aria-pressed={services.includes(s.slug)}
                onClick={() => setServices(services.includes(s.slug) ? services.filter((x) => x !== s.slug) : [...services, s.slug])}>{s.name}</button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="field-label" htmlFor="qf-price">Precio (COP)</label>
            <input id="qf-price" name="price" type="number" min={0} step={1000} required inputMode="numeric" className="field" /></div>
          <div><label className="field-label" htmlFor="qf-days">Tiempo de entrega (días)</label>
            <input id="qf-days" name="delivery_days" type="number" min={1} required inputMode="numeric" className="field" defaultValue={7} /></div>
        </div>
        <div><label className="field-label" htmlFor="qf-cond">Condiciones del servicio</label>
          <textarea id="qf-cond" name="conditions" rows={4} className="field" defaultValue={DEFAULT_CONDITIONS} /></div>
        {error && <Alert>{error}</Alert>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Enviando…' : 'Enviar cotización al cliente'}</button>
        <p className="text-center text-xs text-tinta/60">Si ya había una cotización pendiente para esta solicitud, quedará reemplazada.</p>
      </form>
    </dialog>
  )
}

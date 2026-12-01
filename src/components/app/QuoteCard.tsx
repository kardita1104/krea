import { useState } from 'react'
import { CalendarClock, Check, PencilLine, X } from 'lucide-react'
import type { Quote } from '../../lib/types'
import { money, dateShort } from '../../lib/format'
import { DEFAULT_SERVICES } from '../../lib/constants'
import { respondQuote } from '../../lib/api'
import { errorMessage } from '../../lib/supabase'
import { useAuth } from '../../auth/AuthProvider'
import { QuoteBadge } from '../ui/StatusBadge'
import { Alert } from '../ui/Alert'

const serviceName = (slug: string) => DEFAULT_SERVICES.find((s) => s.slug === slug)?.name ?? slug

export function QuoteCard({ quote, onChange, compact = false }: { quote: Quote; onChange?: () => void; compact?: boolean }) {
  const { profile } = useAuth()
  const [mode, setMode] = useState<null | 'rechazar' | 'cambios'>(null)
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canRespond = profile?.id === quote.client_id && quote.status === 'enviada'

  async function act(action: 'aceptar' | 'rechazar' | 'cambios') {
    if (action === 'cambios' && !feedback.trim()) { setError('Cuéntale al diseñador qué cambios necesitas.'); return }
    setBusy(true); setError('')
    try { await respondQuote(quote.id, action, feedback.trim() || undefined); setMode(null); onChange?.() }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  return (
    <article className={`overflow-hidden rounded-[28px] border-[3px] ${quote.status === 'enviada' ? 'border-krea' : 'border-rosa'} bg-white`} aria-label={`Cotización: ${quote.project_name}`}>
      <header className="flex flex-wrap items-center justify-between gap-2 bg-rosa-50 px-5 py-3">
        <p className="text-xs font-extrabold uppercase tracking-widest text-krea-deep">Cotización · {dateShort(quote.created_at)}</p>
        <QuoteBadge status={quote.status} />
      </header>
      <div className="p-5">
        <h3 className="text-2xl font-black uppercase italic leading-none">{quote.project_name}</h3>
        {!compact && <p className="mt-3 whitespace-pre-line text-sm text-tinta/85">{quote.description}</p>}
        {quote.services.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">{quote.services.map((s) => <li key={s} className="rounded-full bg-rosa px-3 py-1 text-xs font-bold text-krea-deep">{serviceName(s)}</li>)}</ul>
        )}
        <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-3">
          <p><span className="block text-xs font-bold uppercase text-tinta/60">Precio</span><span className="display text-4xl text-krea-deep">{money(Number(quote.price), quote.currency)}</span></p>
          <p className="flex items-center gap-2 font-bold"><CalendarClock className="size-5 text-krea" aria-hidden="true" /> {quote.delivery_days} días de entrega</p>
        </div>
        {!compact && quote.conditions && (
          <details className="mt-4 rounded-2xl bg-gris p-3 text-sm">
            <summary className="cursor-pointer font-bold">Condiciones del servicio</summary>
            <p className="mt-2 whitespace-pre-line text-tinta/85">{quote.conditions}</p>
          </details>
        )}
        {quote.client_feedback && <p className="mt-4 rounded-2xl bg-rosa-50 p-3 text-sm"><strong>Comentario del cliente:</strong> {quote.client_feedback}</p>}

        {canRespond && (
          <div className="mt-5 border-t-2 border-rosa-50 pt-5">
            {mode ? (
              <div className="grid gap-3">
                <label htmlFor={`fb-${quote.id}`} className="field-label">{mode === 'cambios' ? '¿Qué te gustaría cambiar?' : '¿Nos cuentas por qué? (opcional)'}</label>
                <textarea id={`fb-${quote.id}`} rows={3} className="field" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
                {error && <Alert>{error}</Alert>}
                <div className="flex flex-wrap gap-2">
                  <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => act(mode)}>{mode === 'cambios' ? 'Enviar cambios' : 'Confirmar rechazo'}</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setMode(null)}>Volver</button>
                </div>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => act('aceptar')}><Check className="size-4" aria-hidden="true" /> Aceptar</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setMode('cambios')}><PencilLine className="size-4" aria-hidden="true" /> Pedir cambios</button>
                <button className="btn btn-sm border-2 border-gris text-tinta hover:bg-gris" onClick={() => setMode('rechazar')}><X className="size-4" aria-hidden="true" /> Rechazar</button>
                {error && <div className="sm:col-span-3"><Alert>{error}</Alert></div>}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

import { QUOTE_STATUS, REQUEST_STATUS } from '../../lib/constants'
import type { QuoteStatus, RequestStatus } from '../../lib/types'

const TONES = {
  rosa: 'bg-rosa text-krea-deep',
  rojo: 'bg-krea-deep text-white',
  tinta: 'bg-tinta text-white',
  blanco: 'bg-white text-tinta border-2 border-gris',
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const s = REQUEST_STATUS[status]
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${TONES[s.tone]}`}>{s.label}</span>
}

export function QuoteBadge({ status }: { status: QuoteStatus }) {
  const tone = status === 'aceptada' ? TONES.rojo : status === 'enviada' ? TONES.rosa : TONES.blanco
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${tone}`}>{QUOTE_STATUS[status]}</span>
}

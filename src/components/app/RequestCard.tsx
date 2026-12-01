import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { DesignRequest } from '../../lib/types'
import { BUSINESS_TYPES, DEFAULT_SERVICES, REQUEST_STATUS } from '../../lib/constants'
import { dateShort } from '../../lib/format'
import { StatusBadge } from '../ui/StatusBadge'
import { Avatar } from '../ui/Avatar'

export function RequestCard({ r, showClient = false, actions }: { r: DesignRequest; showClient?: boolean; actions?: React.ReactNode }) {
  const pct = r.status === 'cancelado' ? 0 : Math.round((REQUEST_STATUS[r.status].step / 7) * 100)
  return (
    <article className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-tinta/60">{BUSINESS_TYPES[r.business_type]} · {dateShort(r.created_at)}</p>
          <h3 className="mt-1 truncate text-2xl font-black uppercase italic leading-none">{r.business_name}</h3>
        </div>
        <StatusBadge status={r.status} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-tinta/80">{r.description}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {r.services.slice(0, 3).map((s) => <li key={s} className="rounded-full bg-rosa-50 px-2.5 py-1 text-xs font-bold">{DEFAULT_SERVICES.find((x) => x.slug === s)?.name ?? s}</li>)}
        {r.services.length > 3 && <li className="rounded-full bg-rosa-50 px-2.5 py-1 text-xs font-bold">+{r.services.length - 3}</li>}
      </ul>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-rosa-50" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance">
        <div className="h-full rounded-full bg-krea transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {showClient && r.client ? (
          <span className="flex items-center gap-2 text-sm font-bold"><Avatar name={r.client.full_name} url={r.client.avatar_url} size={28} /> {r.client.full_name}</span>
        ) : r.designer ? (
          <span className="flex items-center gap-2 text-sm font-bold"><Avatar name={r.designer.full_name} url={r.designer.avatar_url} size={28} /> {r.designer.full_name}</span>
        ) : <span className="text-sm text-tinta/60">Sin diseñador asignado aún</span>}
        <div className="flex flex-wrap gap-2">
          {actions}
          <Link to={`/proyectos/${r.id}`} className="btn btn-ghost btn-sm">Ver detalle <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  )
}

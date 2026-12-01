import { Check } from 'lucide-react'
import { REQUEST_STATUS, STATUS_FLOW } from '../../lib/constants'
import type { RequestStatus } from '../../lib/types'

export function StatusTimeline({ status }: { status: RequestStatus }) {
  if (status === 'cancelado') return <p className="rounded-2xl bg-gris p-4 font-bold">Este proyecto fue cancelado.</p>
  const current = REQUEST_STATUS[status].step
  return (
    <ol className="grid gap-3 sm:grid-cols-7 sm:gap-1" aria-label="Estado del proyecto">
      {STATUS_FLOW.map((s) => {
        const step = REQUEST_STATUS[s].step
        const done = step < current
        const now = step === current
        return (
          <li key={s} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2" aria-current={now ? 'step' : undefined}>
            <div className="flex items-center sm:w-full">
              <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-black ${done ? 'bg-krea text-white' : now ? 'bg-krea-deep text-white ring-4 ring-rosa' : 'bg-rosa-50 text-tinta/50'}`}>
                {done ? <Check className="size-4" aria-hidden="true" /> : step}
              </span>
              <span className={`hidden h-1 flex-1 rounded-full sm:block ${done ? 'bg-krea' : 'bg-rosa-50'}`} aria-hidden="true" />
            </div>
            <span className={`text-sm font-bold leading-tight sm:text-xs ${now ? 'text-krea-deep' : done ? 'text-tinta' : 'text-tinta/50'}`}>{REQUEST_STATUS[s].label}</span>
          </li>
        )
      })}
    </ol>
  )
}

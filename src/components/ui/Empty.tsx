import type { ReactNode } from 'react'
import { Donut } from '../brand/Doodles'

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] border-2 border-dashed border-rosa bg-rosa-50/60 px-6 py-12 text-center">
      <Donut className="w-20 text-krea" />
      <h3 className="mt-3 text-lg font-extrabold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-tinta/75">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

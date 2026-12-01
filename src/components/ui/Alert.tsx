export function Alert({ kind = 'error', children }: { kind?: 'error' | 'ok'; children: React.ReactNode }) {
  return (
    <p role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl px-4 py-3 text-sm font-semibold ${kind === 'error' ? 'border-2 border-krea bg-rosa-50 text-krea-deep' : 'bg-rosa text-krea-deep'}`}>
      {children}
    </p>
  )
}

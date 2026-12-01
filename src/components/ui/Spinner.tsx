export function Spinner({ label = 'Cargando' }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 text-krea-deep">
      <svg className="size-10 animate-spin" viewBox="0 0 50 50" aria-hidden="true">
        <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="6" />
        <path d="M25 5a20 20 0 0 1 20 20" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <span className="hand text-xl">{label}…</span>
    </div>
  )
}

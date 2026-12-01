import { initials } from '../../lib/format'

export function Avatar({ name, url, size = 40, ring = false }: { name: string; url?: string | null; size?: number; ring?: boolean }) {
  const cls = `shrink-0 rounded-full object-cover ${ring ? 'ring-4 ring-white' : ''}`
  if (url) return <img src={url} alt={name} width={size} height={size} className={cls} style={{ width: size, height: size }} />
  return (
    <span className={`${cls} grid place-items-center bg-krea font-black italic text-white`} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-label={name}>
      {initials(name)}
    </span>
  )
}

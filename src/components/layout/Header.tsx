import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { useAuth, homeForRole } from '../../auth/AuthProvider'
import { Avatar } from '../ui/Avatar'

const NAV = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/#servicios', label: 'Servicios' },
  { to: '/plantillas', label: 'Plantillas' },
  { to: '/#como-funciona', label: 'Cómo funciona' },
  { to: '/#contacto', label: 'Contacto' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { session, profile, signOut } = useAuth()
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname, location.hash])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  const isActive = (to: string) => (to.includes('#') ? location.pathname === '/' && location.hash === to.slice(1) : undefined)

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-white/95 shadow-[0_2px_0_#FFE5E8] backdrop-blur' : 'bg-white'}`}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-krea focus:px-4 focus:py-2 focus:text-white">
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-full bg-rosa-50 p-1.5">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.end}
                  className={({ isActive: routeActive }) => {
                    const active = isActive(n.to) ?? (routeActive && !location.hash)
                    return `block rounded-full px-4 py-2 text-sm font-bold transition ${active ? 'bg-krea text-white' : 'text-tinta hover:bg-rosa hover:text-krea-deep'}`
                  }}
                >
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {session && profile ? (
            <>
              <Link to={homeForRole(profile.role)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-4 font-bold hover:bg-rosa-50">
                <Avatar name={profile.full_name} url={profile.avatar_url} size={36} />
                Mi espacio
              </Link>
              <button onClick={signOut} className="grid size-11 place-items-center rounded-full text-tinta hover:bg-rosa-50" aria-label="Cerrar sesión">
                <LogOut className="size-5" />
              </button>
            </>
          ) : (
            <>
              <Link to="/ingresar" className="rounded-full px-4 py-2.5 text-sm font-bold text-tinta hover:text-krea-deep">Iniciar sesión</Link>
              <Link to="/registro" className="btn btn-primary btn-sm">Registrarse</Link>
            </>
          )}
        </div>

        <button
          className="grid size-12 place-items-center rounded-full bg-krea text-white lg:hidden"
          onClick={() => setOpen(true)} aria-label="Abrir menú" aria-expanded={open} aria-controls="menu-movil"
        >
          <Menu className="size-6" />
        </button>
      </div>

      {/* Menú móvil a pantalla completa */}
      <div
        id="menu-movil"
        className={`on-red grain fixed inset-0 z-50 flex flex-col bg-krea px-6 pb-8 pt-4 text-white transition duration-300 lg:hidden ${open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'}`}
        role="dialog" aria-modal="true" aria-label="Menú"
      >
        <div className="flex h-14 items-center justify-between">
          <Logo tone="white" />
          <button onClick={() => setOpen(false)} className="grid size-12 place-items-center rounded-full bg-white text-krea" aria-label="Cerrar menú">
            <X className="size-6" />
          </button>
        </div>
        <nav aria-label="Móvil" className="mt-8 flex-1">
          <ul className="space-y-1">
            {NAV.map((n, i) => (
              <li key={n.to} style={{ transitionDelay: `${i * 40}ms` }}>
                <Link to={n.to} className="display block py-2 text-5xl hover:translate-x-2 transition-transform">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-3">
          {session && profile ? (
            <>
              <Link to={homeForRole(profile.role)} className="btn btn-light">Mi espacio</Link>
              <button onClick={signOut} className="btn btn-ghost-light">Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link to="/registro" className="btn btn-light">Registrarse</Link>
              <Link to="/ingresar" className="btn btn-ghost-light">Iniciar sesión</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

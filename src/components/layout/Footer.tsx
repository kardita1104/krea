import { Link } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { Croissant, IceCream } from '../brand/Doodles'
import { isDemo } from '../../lib/supabase'
import { resetDemo } from '../../lib/demo'

export function Footer() {
  return (
    <footer className="on-red grain relative overflow-hidden bg-krea text-white">
      <IceCream className="pointer-events-none absolute -right-6 top-6 w-40 rotate-12 text-white/25" />
      <Croissant className="pointer-events-none absolute -left-8 bottom-4 w-44 -rotate-12 text-white/20" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="display text-[clamp(2.4rem,7vw,5.5rem)]">¡Dale sabor<br />a la identidad!</p>
        <div className="mt-10 grid gap-8 border-t-2 border-white/30 pt-8 sm:grid-cols-3">
          <div>
            <Logo tone="white" />
            <p className="mt-3 max-w-xs text-sm text-white/90">Estudio creativo de diseño gráfico especializado en negocios gastronómicos.</p>
          </div>
          <nav aria-label="Pie de página">
            <ul className="grid grid-cols-2 gap-2 text-sm font-bold">
              <li><Link className="hover:underline" to="/#servicios">Servicios</Link></li>
              <li><Link className="hover:underline" to="/plantillas">Plantillas</Link></li>
              <li><Link className="hover:underline" to="/#como-funciona">Cómo funciona</Link></li>
              <li><Link className="hover:underline" to="/solicitar">Solicitar diseño</Link></li>
              <li><Link className="hover:underline" to="/disenadores">Hablar con un diseñador</Link></li>
              <li><Link className="hover:underline" to="/#contacto">Contacto</Link></li>
            </ul>
          </nav>
          <p className="text-sm text-white/90 sm:text-right">
            Solo trabajamos con restaurantes, cafeterías, heladerías, panaderías, comidas rápidas, bares y marcas de alimentos y bebidas.
            <br /><br />© {new Date().getFullYear()} KREA
            {isDemo && (<><br /><span className="text-white/80">Prototipo con datos de ejemplo · </span><button onClick={resetDemo} className="font-bold underline">Reiniciar demo</button></>)}
          </p>
        </div>
      </div>
    </footer>
  )
}

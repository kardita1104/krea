import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { DEFAULT_SERVICES } from '../../lib/constants'
import { supabase } from '../../lib/supabase'
import { ServiceIcon } from '../ui/ServiceIcon'
import { Squiggle } from '../brand/Doodles'

type S = { slug: string; name: string; description: string; icon: string }

// Variaciones visuales para que la grilla se sienta editorial, no de plantilla
const LOOKS = [
  'bg-krea text-white sm:col-span-2 sm:row-span-2',
  'bg-rosa text-tinta',
  'bg-white text-tinta border-[3px] border-krea',
  'bg-rosa-50 text-tinta',
  'bg-krea-deep text-white',
  'bg-white text-tinta border-[3px] border-rosa sm:col-span-2',
  'bg-rosa text-tinta',
  'bg-krea text-white',
  'bg-rosa-50 text-tinta',
  'bg-white text-tinta border-[3px] border-krea sm:col-span-2 lg:col-span-1',
]
const TILT = ['-rotate-1', 'rotate-1', '', '-rotate-[0.6deg]', 'rotate-[0.8deg]', '', 'rotate-1', '-rotate-1', '', 'rotate-[0.5deg]']

export function Services() {
  const [services, setServices] = useState<S[]>(DEFAULT_SERVICES)

  useEffect(() => {
    if (!supabase) return
    supabase.from('services').select('slug,name,description,icon').eq('active', true).order('sort_order')
      .then(({ data }) => { if (data && data.length) setServices(data as S[]) })
  }, [])

  return (
    <section id="servicios" className="scroll-mt-24 bg-white py-20 sm:py-28" aria-labelledby="servicios-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="hand text-3xl text-krea-deep">lo que cocinamos</p>
            <h2 id="servicios-title" className="display text-[clamp(2.8rem,8vw,6rem)] text-tinta">
              Servicios <span className="text-krea">con sabor</span>
            </h2>
            <Squiggle className="mt-2 w-40 text-krea" />
          </div>
          <p className="max-w-md text-lg text-tinta/80">Todo lo que tu negocio necesita para verse tan bien como sabe. Elige uno o combínalos.</p>
        </div>

        <ul className="mt-12 grid auto-rows-[minmax(190px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const red = LOOKS[i % LOOKS.length]!.includes('text-white')
            const big = i === 0
            return (
              <li key={s.slug} className={`group relative flex flex-col justify-between overflow-hidden rounded-[32px] p-6 transition duration-300 hover:-translate-y-1 hover:rotate-0 ${LOOKS[i % LOOKS.length]} ${TILT[i % TILT.length]}`}>
                <span className={`absolute right-5 top-4 font-black italic ${red ? 'text-white/25' : 'text-krea/15'} ${big ? 'text-8xl' : 'text-6xl'}`} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={`wiggle grid place-items-center rounded-2xl ${big ? 'size-20' : 'size-14'} ${red ? 'bg-white text-krea' : 'bg-krea text-white'}`}>
                  <ServiceIcon name={s.icon} className={big ? 'size-10' : 'size-7'} />
                </span>
                <div className="mt-6">
                  <h3 className={`font-black uppercase italic leading-none tracking-tight ${big ? 'text-4xl sm:text-5xl' : 'text-xl'}`}>{s.name}</h3>
                  <p className={`mt-2 ${big ? 'max-w-sm text-lg' : 'text-sm'} ${red ? 'text-white/90' : 'text-tinta/80'}`}>{s.description}</p>
                </div>
                {big && (
                  <Link to="/solicitar" className="btn btn-light mt-6 self-start">Empezar mi marca <ArrowUpRight className="size-5" aria-hidden="true" /></Link>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

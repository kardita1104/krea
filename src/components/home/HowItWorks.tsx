import { Link } from 'react-router-dom'
import { MessageCircle, Receipt, Rocket, Send } from 'lucide-react'
import { Arrow } from '../brand/Doodles'

const STEPS = [
  { n: '01', title: 'Cuéntanos tu idea', text: 'Describe tu negocio y lo que necesitas. Puedes adjuntar fotos y referencias.', Icon: Send },
  { n: '02', title: 'Conectamos contigo', text: 'Un diseñador real del equipo revisa tu solicitud y te escribe por chat.', Icon: MessageCircle },
  { n: '03', title: 'Recibe tu cotización', text: 'El diseñador analiza tu proyecto y te envía una propuesta económica personalizada.', Icon: Receipt },
  { n: '04', title: '¡Hagamos que suceda!', text: 'Aceptas la propuesta y comienza el diseño. Sigues todo desde tu panel.', Icon: Rocket },
]

export function HowItWorks() {
  return (
    <section id="como-funciona" className="on-red grain relative scroll-mt-24 overflow-hidden bg-krea py-20 text-white sm:py-28" aria-labelledby="como-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <h2 id="como-title" className="display text-[clamp(2.8rem,8vw,6.5rem)]">
            ¿Cómo funciona <span className="sticker-text">KREA</span>?
          </h2>
          <p className="hand max-w-xs -rotate-3 text-3xl">4 pasos y tu marca sale del horno</p>
        </div>

        <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ n, title, text, Icon }, i) => (
            <li key={n} className={`relative rounded-[32px] bg-white p-6 text-tinta shadow-[0_10px_0_#9e0f20] ${i % 2 ? 'lg:translate-y-10 rotate-1' : '-rotate-1'}`}>
              <div className="flex items-center justify-between">
                <span className="display text-6xl text-krea">{n}</span>
                <span className="grid size-14 place-items-center rounded-full bg-rosa text-krea-deep"><Icon className="size-7" aria-hidden="true" /></span>
              </div>
              <h3 className="mt-4 text-2xl font-black uppercase italic leading-none text-krea-deep">{title}</h3>
              <p className="mt-3 text-base text-tinta/85">{text}</p>
              {i < 3 && <Arrow className="absolute -right-10 top-1/2 z-10 hidden w-16 text-white lg:block" />}
            </li>
          ))}
        </ol>

        <div className="mt-20 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Link to="/solicitar" className="btn btn-light text-lg">Cuéntanos tu idea</Link>
          <Link to="/disenadores" className="btn btn-ghost-light text-lg">Hablar con un diseñador</Link>
        </div>
      </div>
    </section>
  )
}

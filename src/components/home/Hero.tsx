import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { FoodPhoto } from '../brand/FoodPhoto'
import { Burst, Tag } from '../brand/Sticker'
import { Arrow, Asterisk, Coffee, IceCream, Pizza, Sparkle, Squiggle } from '../brand/Doodles'
import { ChefHat } from '../brand/Logo'
import { PHOTOS } from '../../lib/constants'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white" aria-labelledby="hero-title">
      {/* forma orgánica roja de fondo */}
      <div className="pointer-events-none absolute -right-40 -top-24 hidden h-[760px] w-[760px] rounded-[44%_56%_38%_62%/52%_38%_62%_48%] bg-krea lg:block" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-6 lg:pb-24 lg:pt-14">
        <div className="relative z-10">
          <Tag tone="rosa" className="-rotate-2">Estudio creativo gastronómico</Tag>

          <h1 id="hero-title" className="display mt-6 text-[clamp(3rem,10.5vw,7.4rem)] text-tinta">
            Tu negocio <br />
            tiene{' '}
            <span className="relative inline-block -rotate-2 rounded-full bg-krea px-[0.18em] pb-[0.06em] text-white shadow-[0_8px_0_#9e0f20]">sabor.</span>
          </h1>
          <p className="display mt-4 text-[clamp(1.6rem,4.6vw,3.2rem)] text-krea">
            Tu marca también <span className="marker text-krea-deep">debería</span> tenerlo.
          </p>
          <Squiggle className="mt-3 w-48 text-krea" />

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-tinta/85">
            Conectamos tu negocio gastronómico con <strong className="text-krea-deep">diseñadores reales</strong> que transforman tus ideas en una identidad visual que se hace notar.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link to="/solicitar" className="btn btn-primary text-lg">Quiero diseñar mi marca <ArrowRight className="size-5" aria-hidden="true" /></Link>
            <Link to="/plantillas" className="btn btn-ghost text-lg">Explorar plantillas</Link>
          </div>

          <div className="relative mt-8 hidden items-center gap-3 sm:flex">
            <span className="hand text-2xl text-krea-deep -rotate-3">sin robots: personas que diseñan</span>
            <Arrow className="w-20 -scale-x-100 rotate-12 text-krea" />
          </div>
        </div>

        {/* Collage */}
        <div className="relative z-0 mx-auto h-[440px] w-full max-w-[540px] sm:h-[540px]" aria-label="Collage de productos gastronómicos">
          <div className="absolute inset-x-4 inset-y-6 rounded-[46%_54%_40%_60%/55%_45%_55%_45%] bg-krea lg:hidden" aria-hidden="true" />
          <FoodPhoto src={PHOTOS.burger} alt="Hamburguesa artesanal" className="absolute left-[8%] top-[10%] h-[52%] w-[60%] -rotate-6" />
          <FoodPhoto src={PHOTOS.coffee} alt="Café de especialidad" Fallback={Coffee} shape="circle" className="absolute right-[2%] top-[2%] w-[36%] rotate-6" />
          <FoodPhoto src={PHOTOS.icecream} alt="Helado artesanal" Fallback={IceCream} shape="pill" className="absolute bottom-[4%] right-[8%] h-[46%] w-[30%] rotate-[8deg]" />
          <FoodPhoto src={PHOTOS.pizza} alt="Pizza recién horneada" Fallback={Pizza} shape="rounded" className="absolute bottom-[2%] left-[4%] h-[34%] w-[44%] rotate-3" />

          <Burst className="absolute left-[44%] top-[38%] w-[34%] rotate-12 text-[clamp(.85rem,2.6vw,1.15rem)]" tone="white">100% gastro&shy;nómico</Burst>
          <div className="float-slow absolute -left-1 top-[2%] grid size-20 place-items-center rounded-full border-4 border-white bg-white shadow-[0_6px_0_rgba(158,15,32,.3)] sm:size-24">
            <ChefHat className="w-14 sm:w-16" />
          </div>
          <Tag tone="white" className="absolute bottom-[-2%] left-[36%] rotate-[-8deg] sm:bottom-[42%] sm:left-auto sm:right-[-2%]">Hecho a mano</Tag>
          <Sparkle className="absolute right-[40%] top-[4%] w-8 text-white lg:text-white" />
          <Asterisk className="absolute bottom-[38%] left-[2%] w-9 text-white" />
        </div>
      </div>
    </section>
  )
}

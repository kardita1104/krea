import { Link } from 'react-router-dom'
import { FoodPhoto } from '../brand/FoodPhoto'
import { Cocktail, Croissant, IceCream } from '../brand/Doodles'
import { Tag } from '../brand/Sticker'
import { PHOTOS } from '../../lib/constants'

const SECTORS = ['Restaurantes', 'Cafeterías', 'Heladerías', 'Panaderías y pastelerías', 'Comidas rápidas', 'Bares y gastrobares', 'Emprendimientos de alimentos y bebidas', 'Marcas de productos gastronómicos']

export function Sectors() {
  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="sectores-title">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div className="relative mx-auto h-[420px] w-full max-w-[520px]">
          <FoodPhoto src={PHOTOS.croissant} alt="Croissants de panadería" Fallback={Croissant} className="absolute left-0 top-0 h-[58%] w-[62%] -rotate-3" />
          <FoodPhoto src={PHOTOS.cocktail} alt="Cóctel de gastrobar" Fallback={Cocktail} shape="pill" className="absolute right-0 top-[12%] h-[62%] w-[34%] rotate-6" />
          <FoodPhoto src={PHOTOS.plate} alt="Plato de restaurante" Fallback={IceCream} shape="rounded" className="absolute bottom-0 left-[18%] h-[40%] w-[56%] rotate-2" />
          <Tag className="absolute left-[6%] top-[52%] -rotate-6">Solo gastronomía</Tag>
        </div>

        <div>
          <p className="hand text-3xl text-krea-deep">nuestra especialidad</p>
          <h2 id="sectores-title" className="display text-[clamp(2.6rem,7vw,5.2rem)]">
            Si se come <br />o se bebe, <span className="text-krea">es lo nuestro.</span>
          </h2>
          <p className="mt-5 max-w-lg text-lg text-tinta/80">
            Conocemos tu mundo: cartas, domicilios, vitrinas, temporadas y promociones. Por eso diseñamos solo para negocios gastronómicos.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {SECTORS.map((s, i) => (
              <li key={s} className={`rounded-full px-4 py-2 text-sm font-extrabold ${i % 3 === 0 ? 'bg-krea text-white' : i % 3 === 1 ? 'bg-rosa text-krea-deep' : 'border-2 border-krea text-krea-deep'}`}>{s}</li>
            ))}
          </ul>
          <Link to="/solicitar" className="btn btn-primary mt-10">Quiero diseñar mi marca</Link>
        </div>
      </div>
    </section>
  )
}

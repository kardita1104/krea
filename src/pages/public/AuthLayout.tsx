import type { ReactNode } from 'react'
import { FoodPhoto } from '../../components/brand/FoodPhoto'
import { LogoSticker } from '../../components/brand/Logo'
import { PHOTOS } from '../../lib/constants'
import { Coffee } from '../../components/brand/Doodles'

export function AuthLayout({ title, subtitle, children }: { title: ReactNode; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      <div className="on-red grain relative hidden overflow-hidden bg-krea p-12 lg:flex lg:flex-col lg:justify-between">
        <LogoSticker className="mt-16 self-center" />
        <FoodPhoto src={PHOTOS.coffee} alt="Café" Fallback={Coffee} shape="circle" className="absolute -bottom-10 -left-10 w-64 rotate-6" />
        <p className="display relative self-end text-right text-5xl text-white">¡Dale sabor<br />a la identidad!</p>
      </div>
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="display text-5xl sm:text-6xl">{title}</h1>
          <p className="mt-3 text-tinta/75">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}

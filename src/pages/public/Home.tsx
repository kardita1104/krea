import { Hero } from '../../components/home/Hero'
import { Marquee } from '../../components/home/Marquee'
import { Services } from '../../components/home/Services'
import { HowItWorks } from '../../components/home/HowItWorks'
import { TemplatesPreview } from '../../components/home/TemplatesPreview'
import { Sectors } from '../../components/home/Sectors'
import { Contact } from '../../components/home/Contact'

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Services />
      <HowItWorks />
      <Sectors />
      <TemplatesPreview />
      <Contact />
    </>
  )
}

import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Send } from 'lucide-react'
import { errorMessage, supabase } from '../../lib/supabase'
import { Alert } from '../ui/Alert'
import { SetupNotice } from '../layout/SetupNotice'
import { Burger } from '../brand/Doodles'

export function Contact() {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return
    const f = new FormData(e.currentTarget)
    setState('sending')
    const { error } = await supabase.from('contact_messages').insert({
      name: String(f.get('name')), email: String(f.get('email')),
      business: String(f.get('business') || '') || null, message: String(f.get('message')),
    })
    if (error) { setError(errorMessage(error)); setState('error'); return }
    setState('ok'); (e.target as HTMLFormElement).reset()
  }

  return (
    <section id="contacto" className="scroll-mt-24 bg-white py-20 sm:py-28" aria-labelledby="contacto-title">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="relative">
          <h2 id="contacto-title" className="display text-[clamp(2.8rem,8vw,6rem)]">Hablemos <br /><span className="text-krea">de tu marca</span></h2>
          <p className="mt-5 max-w-md text-lg text-tinta/80">¿Tienes una pregunta rápida? Escríbenos. Si ya sabes qué necesitas, ve directo a solicitar tu diseño o habla con un diseñador.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/solicitar" className="btn btn-primary">Solicitar diseño</Link>
            <Link to="/disenadores" className="btn btn-ghost"><MessageCircle className="size-5" aria-hidden="true" /> Chatear</Link>
          </div>
          <Burger className="mt-10 hidden w-44 -rotate-6 text-krea lg:block" />
        </div>

        <div className="card rotate-[0.6deg] p-6 sm:p-8">
          {!supabase ? (
            <SetupNotice compact feature="el formulario de contacto" />
          ) : state === 'ok' ? (
            <div className="py-10 text-center">
              <p className="display text-5xl text-krea">¡Recibido!</p>
              <p className="mt-3">Te responderemos muy pronto al correo que nos dejaste.</p>
              <button className="btn btn-ghost mt-6" onClick={() => setState('idle')}>Enviar otro mensaje</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="field-label" htmlFor="c-name">Tu nombre</label><input id="c-name" name="name" required autoComplete="name" className="field" /></div>
                <div><label className="field-label" htmlFor="c-email">Correo</label><input id="c-email" name="email" type="email" required autoComplete="email" className="field" /></div>
              </div>
              <div><label className="field-label" htmlFor="c-biz">Nombre del negocio <span className="font-medium text-tinta/60">(opcional)</span></label><input id="c-biz" name="business" className="field" /></div>
              <div><label className="field-label" htmlFor="c-msg">Mensaje</label><textarea id="c-msg" name="message" required rows={4} className="field" /></div>
              {state === 'error' && <Alert>{error}</Alert>}
              <button className="btn btn-primary" disabled={state === 'sending'}>
                <Send className="size-5" aria-hidden="true" /> {state === 'sending' ? 'Enviando…' : 'Enviar mensaje'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

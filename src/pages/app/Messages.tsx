import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, Paperclip, Receipt, Send, X, FolderOpen } from 'lucide-react'
import { useAuth } from '../../auth/AuthProvider'
import { listConversations } from '../../lib/api'
import { db, errorMessage, signedUrl, supabase, uploadPrivate } from '../../lib/supabase'
import type { Conversation, Message, Quote } from '../../lib/types'
import { AVAILABILITY } from '../../lib/constants'
import { timeShort } from '../../lib/format'
import { AppShell } from '../../components/app/AppShell'
import { QuoteCard } from '../../components/app/QuoteCard'
import { QuoteForm } from '../../components/app/QuoteForm'
import { Avatar } from '../../components/ui/Avatar'
import { Spinner } from '../../components/ui/Spinner'
import { Empty } from '../../components/ui/Empty'
import { Alert } from '../../components/ui/Alert'
import { StatusBadge } from '../../components/ui/StatusBadge'

export default function Messages() {
  const { id } = useParams()
  const { profile } = useAuth()
  const [convs, setConvs] = useState<Conversation[] | null>(null)
  const [unread, setUnread] = useState<Record<string, number>>({})

  const loadList = useCallback(async () => {
    if (!profile) return
    const list = await listConversations()
    setConvs(list)
    const { data } = await db().from('messages').select('conversation_id').is('read_at', null).neq('sender_id', profile.id)
    const counts: Record<string, number> = {}
    for (const m of data ?? []) counts[m.conversation_id] = (counts[m.conversation_id] ?? 0) + 1
    setUnread(counts)
  }, [profile])

  useEffect(() => { void loadList() }, [loadList])

  // Actualiza la bandeja cuando llega cualquier mensaje visible para mí (RLS filtra)
  useEffect(() => {
    if (!supabase) return
    const ch = supabase.channel('bandeja').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => void loadList()).subscribe()
    return () => { void supabase!.removeChannel(ch) }
  }, [loadList])

  const current = convs?.find((c) => c.id === id) ?? null

  return (
    <AppShell>
      <div className="card grid h-[calc(100dvh-11rem)] min-h-[520px] overflow-hidden lg:h-[calc(100dvh-8rem)] lg:grid-cols-[320px_1fr]">
        {/* Bandeja */}
        <aside className={`flex min-h-0 flex-col border-rosa-50 lg:border-r-2 ${id ? 'hidden lg:flex' : 'flex'}`} aria-label="Conversaciones">
          <div className="border-b-2 border-rosa-50 p-5">
            <h1 className="display text-4xl">Mensajes</h1>
            {profile?.role === 'client' && <Link to="/disenadores" className="mt-3 inline-block text-sm font-bold text-krea-deep underline">+ Escribir a un diseñador</Link>}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {convs === null ? <div className="grid place-items-center py-10"><Spinner /></div> : convs.length === 0 ? (
              <div className="p-5"><Empty title="Sin conversaciones">{profile?.role === 'client' ? 'Elige un diseñador del equipo y cuéntale tu idea.' : 'Contacta a un cliente desde una solicitud.'}</Empty></div>
            ) : (
              <ul>
                {convs.map((c) => {
                  const other = profile?.id === c.client_id ? c.designer : c.client
                  const n = unread[c.id] ?? 0
                  return (
                    <li key={c.id}>
                      <Link to={`/mensajes/${c.id}`} aria-current={c.id === id ? 'page' : undefined}
                        className={`flex items-center gap-3 border-l-4 px-4 py-3 transition ${c.id === id ? 'border-krea bg-rosa-50' : 'border-transparent hover:bg-rosa-50/60'}`}>
                        <Avatar name={other?.full_name ?? '?'} url={other?.avatar_url} size={46} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className={`truncate ${n ? 'font-black' : 'font-bold'}`}>{other?.full_name || 'Usuario'}</span>
                            <span className="shrink-0 text-xs text-tinta/60">{timeShort(c.last_message_at)}</span>
                          </span>
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm text-tinta/70">{c.request?.business_name ?? (profile?.id === c.client_id ? 'Consulta general' : c.client?.business_name || 'Consulta general')}</span>
                            {n > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-krea px-1.5 text-[11px] font-black text-white" aria-label={`${n} sin leer`}>{n}</span>}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Conversación */}
        <section className={`min-h-0 flex-col ${id ? 'flex' : 'hidden lg:flex'}`} aria-label="Conversación">
          {id && current ? <Thread key={id} conv={current} onActivity={loadList} /> :
            id && convs !== null ? <div className="p-6"><Empty title="Conversación no encontrada" /></div> :
            id ? <div className="grid flex-1 place-items-center"><Spinner /></div> : (
              <div className="grid flex-1 place-items-center p-8 text-center">
                <div><p className="display text-5xl text-krea">Hablemos</p><p className="mt-2 text-tinta/70">Elige una conversación para empezar.</p></div>
              </div>
            )}
        </section>
      </div>
    </AppShell>
  )
}

function Thread({ conv, onActivity }: { conv: Conversation; onActivity: () => void }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [quotes, setQuotes] = useState<Record<string, Quote>>({})
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [quoteOpen, setQuoteOpen] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const isClient = profile?.id === conv.client_id
  const other = isClient ? conv.designer : conv.client
  const staff = profile?.role === 'designer' || profile?.role === 'admin'

  const loadQuotes = useCallback(async (ids: string[]) => {
    if (!ids.length) return
    const { data } = await db().from('quotes').select('*').in('id', ids)
    setQuotes((q) => ({ ...q, ...Object.fromEntries(((data as Quote[]) ?? []).map((x) => [x.id, x])) }))
  }, [])

  const markRead = useCallback(async () => {
    if (!profile) return
    await db().from('messages').update({ read_at: new Date().toISOString() }).eq('conversation_id', conv.id).neq('sender_id', profile.id).is('read_at', null)
    onActivity()
  }, [conv.id, profile, onActivity])

  useEffect(() => {
    db().from('messages').select('*').eq('conversation_id', conv.id).order('created_at').limit(500).then(({ data }) => {
      const list = (data as Message[]) ?? []
      setMessages(list)
      void loadQuotes([...new Set(list.map((m) => m.quote_id).filter(Boolean) as string[])])
      void markRead()
    })
  }, [conv.id, loadQuotes, markRead])

  // Tiempo real: mensajes nuevos y cambios de cotización
  useEffect(() => {
    if (!supabase) return
    const ch = supabase.channel(`chat-${conv.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conv.id}` }, (p) => {
        const m = p.new as Message
        setMessages((list) => (list && !list.some((x) => x.id === m.id) ? [...list, m] : list))
        if (m.quote_id) void loadQuotes([m.quote_id])
        if (m.sender_id !== profile?.id) void markRead()
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'quotes', filter: `conversation_id=eq.${conv.id}` }, (p) => {
        const q = p.new as Quote
        setQuotes((all) => ({ ...all, [q.id]: q }))
      })
      .subscribe()
    return () => { void supabase!.removeChannel(ch) }
  }, [conv.id, loadQuotes, markRead, profile?.id])

  useLayoutEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight }) }, [messages?.length])

  async function send(e?: FormEvent) {
    e?.preventDefault()
    if (!profile || (!text.trim() && !file)) return
    setSending(true); setError('')
    try {
      let attachment: { attachment_path: string; attachment_name: string; attachment_mime: string } | null = null
      if (file) {
        const path = await uploadPrivate('conversations', conv.id, file)
        attachment = { attachment_path: path, attachment_name: file.name, attachment_mime: file.type }
        if (conv.request_id) {
          await db().from('request_files').insert({ request_id: conv.request_id, uploaded_by: profile.id, storage_path: path, file_name: file.name, mime_type: file.type, size_bytes: file.size, kind: 'chat' })
        }
      }
      const { data, error } = await db().from('messages').insert({ conversation_id: conv.id, sender_id: profile.id, body: text.trim(), ...attachment }).select().single()
      if (error) throw error
      setMessages((list) => (list && !list.some((x) => x.id === data.id) ? [...list, data as Message] : list))
      setText(''); setFile(null)
    } catch (err) { setError(errorMessage(err)) } finally { setSending(false) }
  }

  const groups = useMemo(() => {
    const out: { day: string; items: Message[] }[] = []
    for (const m of messages ?? []) {
      const day = new Date(m.created_at).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
      if (out.at(-1)?.day !== day) out.push({ day, items: [] })
      out.at(-1)!.items.push(m)
    }
    return out
  }, [messages])

  return (
    <>
      <header className="flex items-center gap-3 border-b-2 border-rosa-50 px-3 py-3 sm:px-5">
        <button onClick={() => navigate('/mensajes')} className="grid size-11 place-items-center rounded-full hover:bg-rosa-50 lg:hidden" aria-label="Volver a la bandeja"><ArrowLeft className="size-5" /></button>
        <Avatar name={other?.full_name ?? '?'} url={other?.avatar_url} size={48} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black">{other?.full_name || 'Usuario'}</p>
          {isClient && conv.designer ? (
            <p className="flex items-center gap-1.5 text-xs font-bold text-tinta/70">
              <span className={`size-2 rounded-full ${AVAILABILITY[conv.designer.availability].dot}`} aria-hidden="true" />
              Diseñador KREA · {AVAILABILITY[conv.designer.availability].label}
            </p>
          ) : <p className="truncate text-xs font-bold text-tinta/70">{conv.client?.business_name || 'Cliente'}</p>}
        </div>
        {conv.request && (
          <Link to={`/proyectos/${conv.request.id}`} className="hidden items-center gap-2 rounded-full bg-rosa-50 px-3 py-2 text-xs font-bold hover:bg-rosa sm:flex">
            <FolderOpen className="size-4" aria-hidden="true" /> {conv.request.business_name} <StatusBadge status={conv.request.status} />
          </Link>
        )}
        {staff && (
          <button className="btn btn-primary btn-sm" onClick={() => setQuoteOpen(true)}><Receipt className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Cotizar</span></button>
        )}
      </header>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto bg-rosa-50/50 px-3 py-4 sm:px-6" aria-live="polite" aria-relevant="additions">
        {messages === null ? <div className="grid h-full place-items-center"><Spinner /></div> : messages.length === 0 ? (
          <div className="mx-auto mt-10 max-w-sm rounded-[24px] bg-white p-6 text-center">
            <p className="text-lg font-black">Empieza la conversación</p>
            <p className="mt-1 text-sm text-tinta/70">{isClient ? 'Cuéntale a tu diseñador sobre tu negocio, qué necesitas y comparte fotos o referencias.' : 'Saluda al cliente y pregúntale lo que necesites para cotizar.'}</p>
          </div>
        ) : groups.map((g) => (
          <div key={g.day}>
            <p className="my-4 text-center text-xs font-bold uppercase tracking-wide text-tinta/50">{g.day}</p>
            <ul className="grid gap-2">
              {g.items.map((m) => <Bubble key={m.id} m={m} mine={m.sender_id === profile?.id} quote={m.quote_id ? quotes[m.quote_id] : undefined} onQuoteChange={() => m.quote_id && loadQuotes([m.quote_id])} />)}
            </ul>
          </div>
        ))}
      </div>

      <form onSubmit={send} className="border-t-2 border-rosa-50 p-3 sm:p-4">
        {error && <div className="mb-2"><Alert>{error}</Alert></div>}
        {file && (
          <div className="mb-2 flex items-center gap-2 rounded-2xl bg-rosa-50 px-3 py-2 text-sm">
            <Paperclip className="size-4 text-krea-deep" aria-hidden="true" /><span className="flex-1 truncate font-bold">{file.name}</span>
            <button type="button" onClick={() => setFile(null)} className="grid size-9 place-items-center rounded-full hover:bg-rosa" aria-label="Quitar adjunto"><X className="size-4" /></button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <label className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-rosa-50 text-krea-deep hover:bg-rosa" aria-label="Adjuntar foto o archivo">
            <Paperclip className="size-5" aria-hidden="true" />
            <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f && f.size > 15 * 1024 * 1024) setError('El archivo supera 15 MB.'); else setFile(f ?? null); e.target.value = '' }} />
          </label>
          <label htmlFor="msg" className="sr-only">Escribe un mensaje</label>
          <textarea id="msg" rows={1} value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe un mensaje…"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send() } }}
            className="field max-h-40 min-h-12 flex-1 resize-none rounded-[24px] py-3" />
          <button className="grid size-12 shrink-0 place-items-center rounded-full bg-krea-deep text-white transition hover:bg-krea disabled:opacity-50" disabled={sending || (!text.trim() && !file)} aria-label="Enviar">
            <Send className="size-5" aria-hidden="true" />
          </button>
        </div>
      </form>

      {quoteOpen && <QuoteForm clientId={conv.client_id} conversationId={conv.id} requestId={conv.request_id} onClose={() => setQuoteOpen(false)} />}
    </>
  )
}

function Bubble({ m, mine, quote, onQuoteChange }: { m: Message; mine: boolean; quote?: Quote; onQuoteChange: () => void }) {
  if (m.kind === 'system') {
    return <li className="mx-auto max-w-md rounded-full bg-white px-4 py-1.5 text-center text-xs font-bold text-krea-deep">{m.body}</li>
  }
  if (m.kind === 'quote') {
    return (
      <li className={`max-w-md ${mine ? 'ml-auto' : ''}`}>
        {quote ? <QuoteCard quote={quote} onChange={onQuoteChange} /> : <p className="rounded-2xl bg-white p-3 text-sm">{m.body}</p>}
        <p className={`mt-1 text-[11px] text-tinta/50 ${mine ? 'text-right' : ''}`}>{timeShort(m.created_at)}</p>
      </li>
    )
  }
  return (
    <li className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] sm:max-w-[70%] ${mine ? 'rounded-[22px] rounded-br-md bg-krea-deep text-white' : 'rounded-[22px] rounded-bl-md bg-white text-tinta shadow-sm'} px-4 py-2.5`}>
        {m.attachment_path && <Attachment m={m} mine={mine} />}
        {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
        <p className={`mt-1 text-right text-[11px] ${mine ? 'text-white/75' : 'text-tinta/50'}`}>
          {timeShort(m.created_at)}{mine && m.read_at && ' · Visto'}
        </p>
      </div>
    </li>
  )
}

function Attachment({ m, mine }: { m: Message; mine: boolean }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => { signedUrl(m.attachment_path!).then(setUrl).catch(() => setUrl(null)) }, [m.attachment_path])
  if (m.attachment_mime?.startsWith('image/')) {
    return url ? (
      <a href={url} target="_blank" rel="noreferrer" className="mb-2 block"><img src={url} alt={m.attachment_name ?? 'Imagen adjunta'} className="max-h-72 rounded-2xl object-cover" /></a>
    ) : <div className="mb-2 h-40 w-56 animate-pulse rounded-2xl bg-rosa/60" />
  }
  return (
    <a href={url ?? undefined} target="_blank" rel="noreferrer" className={`mb-2 flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold ${mine ? 'bg-white/15' : 'bg-rosa-50'}`}>
      <FileText className="size-5" aria-hidden="true" /> <span className="truncate">{m.attachment_name}</span>
    </a>
  )
}

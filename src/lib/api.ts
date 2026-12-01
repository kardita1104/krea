import { db } from './supabase'
import type { Conversation, DesignRequest, Quote } from './types'

export const REQUEST_SELECT =
  '*, client:profiles!design_requests_client_id_fkey(id,full_name,avatar_url,phone,business_name), designer:profiles!design_requests_designer_id_fkey(id,full_name,avatar_url)'

export const CONVERSATION_SELECT =
  '*, client:profiles!conversations_client_id_fkey(id,full_name,avatar_url,business_name), designer:profiles!conversations_designer_id_fkey(id,full_name,avatar_url,availability), request:design_requests(id,business_name,status)'

export async function listRequests(filter?: { clientId?: string; designerId?: string; unassigned?: boolean }) {
  let q = db().from('design_requests').select(REQUEST_SELECT).order('updated_at', { ascending: false })
  if (filter?.clientId) q = q.eq('client_id', filter.clientId)
  if (filter?.designerId) q = q.eq('designer_id', filter.designerId)
  if (filter?.unassigned) q = q.is('designer_id', null).in('status', ['recibida', 'en_revision'])
  const { data, error } = await q
  if (error) throw error
  return data as DesignRequest[]
}

export async function getRequest(id: string) {
  const { data, error } = await db().from('design_requests').select(REQUEST_SELECT).eq('id', id).maybeSingle()
  if (error) throw error
  return data as DesignRequest | null
}

export async function listQuotes(filter: { requestId?: string; clientId?: string } = {}) {
  let q = db().from('quotes').select('*').order('created_at', { ascending: false })
  if (filter.requestId) q = q.eq('request_id', filter.requestId)
  if (filter.clientId) q = q.eq('client_id', filter.clientId)
  const { data, error } = await q
  if (error) throw error
  return data as Quote[]
}

export async function listConversations() {
  const { data, error } = await db().from('conversations').select(CONVERSATION_SELECT).order('last_message_at', { ascending: false })
  if (error) throw error
  return data as Conversation[]
}

export async function respondQuote(id: string, action: 'aceptar' | 'rechazar' | 'cambios', feedback?: string) {
  const { error } = await db().rpc('respond_quote', { p_quote: id, p_action: action, p_feedback: feedback ?? null })
  if (error) throw error
}

export async function contactClient(requestId: string) {
  const { data, error } = await db().rpc('contact_request_client', { p_request: requestId })
  if (error) throw error
  return data as string
}

export async function startConversation(designerId: string, requestId?: string) {
  const { data, error } = await db().rpc('start_conversation', { p_designer: designerId, p_request: requestId ?? null })
  if (error) throw error
  return data as string
}

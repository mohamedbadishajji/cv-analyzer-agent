import { google } from '@ai-sdk/google'
import { streamText, convertToModelMessages, type UIMessage } from 'ai'
import { createClient } from '@/lib/supabase/server'

export const maxDuration = 30

export async function POST(request: Request) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response('Non authentifié.', { status: 401 })
  }

  const { messages, sessionId }: { messages: UIMessage[]; sessionId: string } =
    await request.json()

  // Récupère la session + le CV/analyse liés pour construire le contexte
  const { data: session } = await supabase
    .from('chat_sessions')
    .select('cv_upload_id')
    .eq('id', sessionId)
    .single()

  if (!session) {
    return new Response('Session introuvable.', { status: 404 })
  }

  const { data: cvUpload } = await supabase
    .from('cv_uploads')
    .select('extracted_text')
    .eq('id', session.cv_upload_id)
    .single()

  const { data: analysisRow } = await supabase
    .from('analyses')
    .select('raw_response')
    .eq('cv_upload_id', session.cv_upload_id)
    .single()

  const systemPrompt = `Tu es Verso, un conseiller carrière IA qui aide un candidat à améliorer son CV.
Voici le texte de son CV :
"""
${cvUpload?.extracted_text ?? 'Non disponible'}
"""

Voici l'analyse déjà réalisée sur ce CV :
"""
${JSON.stringify(analysisRow?.raw_response ?? {}, null, 2)}
"""

Réponds aux questions du candidat de manière concrète, personnalisée et actionnable, en t'appuyant sur ce contexte. Reste concis et direct. Si on te demande qui tu es, réponds que tu es Verso.`

  // Sauvegarde le message utilisateur (le dernier de la liste)
  const lastUserMessage = messages[messages.length - 1]
  if (lastUserMessage?.role === 'user') {
    const textPart = lastUserMessage.parts.find((p) => p.type === 'text')
    if (textPart && 'text' in textPart) {
      await supabase.from('chat_messages').insert({
        session_id: sessionId,
        role: 'user',
        content: textPart.text,
      })
    }
  }

  const result = streamText({
    model: google('gemini-3.6-flash'),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse({
    onFinish: async ({ messages: finalMessages }) => {
      const lastAssistantMessage = finalMessages[finalMessages.length - 1]
      const textPart = lastAssistantMessage?.parts.find((p) => p.type === 'text')
      if (textPart && 'text' in textPart) {
        await supabase.from('chat_messages').insert({
          session_id: sessionId,
          role: 'assistant',
          content: textPart.text,
        })
      }
    },
  })
}
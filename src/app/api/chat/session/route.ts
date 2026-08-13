import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })
  }

  const { cvUploadId } = await request.json()

  if (!cvUploadId) {
    return NextResponse.json({ error: 'cvUploadId manquant.' }, { status: 400 })
  }

  const { data: session, error } = await supabase
    .from('chat_sessions')
    .insert({ user_id: user.id, cv_upload_id: cvUploadId })
    .select()
    .single()

  if (error || !session) {
    console.error('Erreur création session:', error)
    return NextResponse.json({ error: 'Erreur lors de la création de la session.' }, { status: 500 })
  }

  return NextResponse.json({ sessionId: session.id })
}
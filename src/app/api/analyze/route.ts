import { NextRequest, NextResponse } from 'next/server'
import { extractCvText, CvExtractionError, MAX_FILE_SIZE_BYTES } from '@/lib/pdf/extractText'
import { analyzeCv } from '@/lib/langchain/analyzeCv'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Tu dois être connecté pour analyser un CV.', code: 'UNAUTHENTICATED' },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const language = (formData.get('language') as string) || 'fr'

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier reçu.', code: 'NO_FILE' },
        { status: 400 }
      )
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Le fichier doit être un PDF.', code: 'NOT_PDF' },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Le fichier dépasse la taille maximale autorisée.', code: 'FILE_TOO_LARGE' },
        { status: 400 }
      )
    }

    // 1. Extraction du texte
    let cvText: string
    try {
      cvText = await extractCvText(file)
    } catch (err) {
      if (err instanceof CvExtractionError) {
        return NextResponse.json(
          { error: err.message, code: err.code },
          { status: 400 }
        )
      }
      throw err
    }

    // 2. Analyse via Gemini + LangChain
    let analysis
    try {
      analysis = await analyzeCv(cvText, language as 'fr' | 'en')
    } catch (err) {
      console.error('Erreur Gemini:', err)
      const message = err instanceof Error ? err.message : ''

      if (message.includes('429') || message.toLowerCase().includes('quota')) {
        return NextResponse.json(
          { error: 'Le service IA est temporairement surchargé. Réessaie dans quelques instants.', code: 'AI_QUOTA_EXCEEDED' },
          { status: 503 }
        )
      }

      return NextResponse.json(
        { error: 'L\'analyse IA a échoué. Réessaie.', code: 'AI_ERROR' },
        { status: 502 }
      )
    }

    // 3. Sauvegarde du CV uploadé
    const { data: cvUpload, error: cvError } = await supabase
      .from('cv_uploads')
      .insert({
        user_id: user.id,
        file_name: file.name,
        extracted_text: cvText,
      })
      .select()
      .single()

    if (cvError || !cvUpload) {
      console.error('Erreur sauvegarde CV:', cvError)
      return NextResponse.json(
        { error: 'Erreur lors de la sauvegarde du CV.', code: 'DB_ERROR' },
        { status: 500 }
      )
    }

    // 4. Sauvegarde de l'analyse
    const { data: savedAnalysis, error: analysisError } = await supabase
      .from('analyses')
      .insert({
        cv_upload_id: cvUpload.id,
        score: analysis.overallScore,
        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        suggestions: {
          projects: analysis.suggestedProjects,
          skills: analysis.suggestedSkills,
        },
        raw_response: analysis,
      })
      .select()
      .single()

    if (analysisError || !savedAnalysis) {
      console.error('Erreur sauvegarde analyse:', analysisError)
      // On nettoie le cv_upload orphelin pour éviter les entrées incohérentes
      await supabase.from('cv_uploads').delete().eq('id', cvUpload.id)
      return NextResponse.json(
        { error: 'Erreur lors de la sauvegarde de l\'analyse.', code: 'DB_ERROR' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      cvUploadId: cvUpload.id,
    })
  } catch (error) {
    console.error('Erreur analyse CV:', error)
    return NextResponse.json(
      { error: 'Une erreur inattendue est survenue.', code: 'UNKNOWN' },
      { status: 500 }
    )
  }
}
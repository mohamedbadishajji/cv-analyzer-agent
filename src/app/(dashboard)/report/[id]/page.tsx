import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ReportView } from '@/components/report/ReportView'
import type { CvAnalysis } from '@/types/cv'

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: cvUpload, error: cvError } = await supabase
    .from('cv_uploads')
    .select('*')
    .eq('id', id)
    .single()

  if (cvError || !cvUpload) {
    notFound()
  }

  const { data: analysisRow, error: analysisError } = await supabase
    .from('analyses')
    .select('*')
    .eq('cv_upload_id', id)
    .single()

  if (analysisError || !analysisRow) {
    notFound()
  }

  const analysis = analysisRow.raw_response as CvAnalysis

  return (
    <ReportView
      fileName={cvUpload.file_name}
      createdAt={cvUpload.created_at}
      cvUploadId={cvUpload.id}
      analysis={analysis}
    />
  )
}
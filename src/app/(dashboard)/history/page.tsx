import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { HistoryList } from '@/components/history/HistoryList'

export default async function HistoryPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: cvUploads } = await supabase
    .from('cv_uploads')
    .select('id, file_name, created_at, analyses(score)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const formatted = (cvUploads ?? []).map((cv) => {
    const score = Array.isArray(cv.analyses)
      ? cv.analyses[0]?.score
      : (cv.analyses as { score: number } | null)?.score

    return {
      id: cv.id,
      file_name: cv.file_name,
      created_at: cv.created_at,
      score,
    }
  })

  return <HistoryList cvUploads={formatted} />
}
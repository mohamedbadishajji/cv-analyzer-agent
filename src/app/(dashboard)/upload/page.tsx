import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CvUploader } from '@/components/upload/CvUploader'
import { UploadTitle } from '@/components/upload/UploadTitle'

export default async function UploadPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <UploadTitle />
      <CvUploader />
    </div>
  )
}
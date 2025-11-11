import { useState } from 'react'
import { schoolAdminService } from '../../../api/schoolAdmin.service'
import { Card, CardContent } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'

export default function SchoolMediaManager() {
  const schoolId = localStorage.getItem('demo_school_id') || ''
  const [preview, setPreview] = useState<string | null>(null)
  async function onUpload(e: React.ChangeEvent<HTMLInputElement>, type: 'hero' | 'gallery' | 'video' | 'tour360') {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await schoolAdminService.uploadMedia(schoolId, file, type)
    setPreview(url)
  }
  return (
    <Card><CardContent className="p-4 space-y-4">
      <Section title="Hero Image" onChange={(e) => onUpload(e, 'hero')} />
      <Section title="Gallery" onChange={(e) => onUpload(e, 'gallery')} />
      <Section title="Videos" onChange={(e) => onUpload(e, 'video')} />
      <Section title="360 Tours" onChange={(e) => onUpload(e, 'tour360')} />
      {preview && <div className="text-sm text-gray-600">Last uploaded: <a className="text-primary" href={preview} target="_blank">{preview}</a></div>}
    </CardContent></Card>
  )
}

function Section({ title, onChange }: { title: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="flex items-center justify-between">
      <div className="font-medium">{title}</div>
      <label className="inline-block">
        <input type="file" className="hidden" onChange={onChange} />
        <Button asChild><span>Upload</span></Button>
      </label>
    </div>
  )
}



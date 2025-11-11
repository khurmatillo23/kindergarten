import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

export default function TeacherDetail({ id, onClose }: { id: string, onClose: () => void }) {
  const qc = useQueryClient()
  const { data, isLoading, isError } = useQuery({ queryKey: ['teacher', id], queryFn: () => schoolAdminService.getTeacher(id) })
  const attach = useMutation({
    mutationFn: (docs: { name: string; file_url: string; type?: string }[]) => schoolAdminService.attachTeacherDocuments(id, docs),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teacher', id] })
  })

  if (isLoading) return <div className="p-6">Loading...</div>
  if (isError || !data) return <div className="p-6 text-red-500">Failed to load</div>

  const t = data
  let documents: any[] = []
  try { documents = t.documentsJson ? JSON.parse(t.documentsJson) : [] } catch {}

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t.fullName}</h2>
          <button onClick={onClose} className="text-sm">Close</button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <img src={t.photoUrl || 'https://placehold.co/128x128'} alt={t.fullName} className="w-32 h-32 rounded-lg object-cover" />
          <div className="col-span-2 space-y-1">
            <div className="text-sm">Role: {t.role}</div>
            <div className="text-sm">Experience: {t.yearsExperience ?? 0} yrs</div>
            {t.languagesJson && <div className="text-sm">Languages: {JSON.parse(t.languagesJson).join(', ')}</div>}
            {t.specializationsJson && <div className="text-sm">Specializations: {JSON.parse(t.specializationsJson).join(', ')}</div>}
            <div className="text-sm">Hire date: {t.hireDate}</div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-2">Documents</h3>
          <div className="space-y-2">
            {documents.map((d, idx) => (
              <a key={idx} href={d.file_url} target="_blank" className="block text-blue-600 underline">{d.name} {d.type ? `(${d.type})` : ''}</a>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input id="docName" placeholder="Name" className="border rounded px-3 py-2" />
            <input id="docUrl" placeholder="File URL" className="border rounded px-3 py-2 flex-1" />
            <button onClick={() => {
              const name = (document.getElementById('docName') as HTMLInputElement).value
              const url = (document.getElementById('docUrl') as HTMLInputElement).value
              if (name && url) attach.mutate([{ name, file_url: url }])
            }} className="btn btn-primary">Attach</button>
          </div>
        </div>
      </div>
    </div>
  )
}



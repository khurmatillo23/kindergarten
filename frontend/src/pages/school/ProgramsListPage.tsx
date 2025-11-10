import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import ProgramCard from '../../components/school/ProgramCard'
import ProgramFormModal from '../../components/school/ProgramFormModal'

export default function ProgramsListPage() {
  const schoolId = localStorage.getItem('demo_school_id') || localStorage.getItem('current_school_id') || ''
  const [page, setPage] = useState(0)
  const [size] = useState(12)
  const [showModal, setShowModal] = useState<null | { program?: any }>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['school-programs', schoolId, page, size],
    queryFn: () => schoolAdminService.listPrograms(schoolId, page, size),
    enabled: !!schoolId
  })

  const items = data?.items || []
  const total = data?.total || 0
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / size)), [total, size])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Programs</h1>
        <button className="btn btn-primary" onClick={() => setShowModal({})}>Add Program</button>
      </div>

      {isLoading && <div>Loading...</div>}
      {isError && <div className="text-red-500">Failed to load programs</div>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((p: any) => (
          <ProgramCard key={p.id} program={p} onEdit={(prog) => setShowModal({ program: prog })} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button className="btn" disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}>Prev</button>
          <div className="text-sm">Page {page + 1} / {totalPages}</div>
          <button className="btn" disabled={page + 1 >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}

      {showModal && (
        <ProgramFormModal
          schoolId={schoolId}
          onClose={() => setShowModal(null)}
          initial={showModal.program}
          programId={showModal.program?.id}
        />
      )}
    </div>
  )
}



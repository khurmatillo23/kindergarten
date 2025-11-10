import { useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import { useState } from 'react'

export default function EnrollmentListPage() {
  const schoolId = localStorage.getItem('demo_school_id') || localStorage.getItem('current_school_id') || ''
  const qc = useQueryClient()
  const [status, setStatus] = useState<'ACTIVE' | 'WITHDRAWN' | 'ALL'>('ACTIVE')

  const allEnrollments: any[] = [] // placeholder; ideally from backend /schools/{id}/enrollments

  const transfer = useMutation({
    mutationFn: (payload: { id: string; to_group_id: string }) => schoolAdminService.transferEnrollment(payload.id, { to_group_id: payload.to_group_id }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['school-enrollments', schoolId] })
  })
  const withdraw = useMutation({
    mutationFn: (id: string) => schoolAdminService.deleteEnrollment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['school-enrollments', schoolId] })
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Enrollments</h1>
        <select className="border rounded px-3 py-2" value={status} onChange={e => setStatus(e.target.value as any)}>
          <option value="ACTIVE">Active</option>
          <option value="WITHDRAWN">Withdrawn</option>
          <option value="ALL">All</option>
        </select>
      </div>
      <div className="border rounded divide-y">
        {allEnrollments.map((enr: any) => (
          <div key={enr.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{enr.childId}</div>
              <div className="text-sm text-muted-foreground">Group: {enr.groupId} • Status: {enr.status}</div>
            </div>
            <div className="flex gap-2">
              <button className="btn" onClick={() => {
                const to = prompt('Transfer to group ID?') || ''
                if (to) transfer.mutate({ id: enr.id, to_group_id: to })
              }}>Transfer</button>
              <button className="btn btn-danger" onClick={() => { if (confirm('Withdraw enrollment?')) withdraw.mutate(enr.id) }}>Withdraw</button>
            </div>
          </div>
        ))}
        {!allEnrollments.length && <div className="p-4 text-sm text-muted-foreground">No enrollments</div>}
      </div>
    </div>
  )
}



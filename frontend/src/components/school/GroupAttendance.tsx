import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

export default function GroupAttendance({ groupId, onClose }: { groupId: string, onClose: () => void }) {
  const qc = useQueryClient()
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [records, setRecords] = useState<Record<string, { child_id: string; status: string; note?: string }>>({})

  const { data: roster } = useQuery({
    queryKey: ['group-roster', groupId],
    queryFn: () => schoolAdminService.getGroupRoster(localStorage.getItem('current_school_id') || '', groupId),
    enabled: !!groupId
  })

  const students = useMemo(() => {
    return (roster?.students || []).map((s: any) => ({ id: s.id || s.child_id || s.email, name: s.name || s.id || 'Unknown' }))
  }, [roster])

  const mark = useMutation({
    mutationFn: () => {
      const items = Object.values(records).filter(r => r.status)
      return schoolAdminService.markAttendance(groupId, date, items)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['group-attendance', groupId] })
      onClose()
    }
  })

  const toggleStatus = (childId: string, status: string) => {
    setRecords(prev => ({ ...prev, [childId]: { child_id: childId, status, note: prev[childId]?.note } }))
  }

  const bulkMark = (status: string) => {
    const updated: typeof records = {}
    students.forEach((s: any) => {
      updated[s.id] = { child_id: s.id, status }
    })
    setRecords(updated)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Mark Attendance</h2>
          <button onClick={onClose} className="text-sm">Close</button>
        </div>
        <input type="date" className="border rounded px-3 py-2" value={date} onChange={e => setDate(e.target.value)} />
        
        <div className="flex gap-2">
          <button className="btn btn-sm" onClick={() => bulkMark('PRESENT')}>Mark All Present</button>
          <button className="btn btn-sm" onClick={() => bulkMark('ABSENT')}>Mark All Absent</button>
          <button className="btn btn-sm" onClick={() => setRecords({})}>Clear</button>
        </div>

        <div className="border rounded divide-y max-h-96 overflow-y-auto">
          {students.map((s: any) => (
            <div key={s.id} className="p-3 flex items-center justify-between">
              <div className="font-medium">{s.name}</div>
              <div className="flex gap-2">
                {['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].map(status => (
                  <button
                    key={status}
                    className={`btn btn-sm ${records[s.id]?.status === status ? 'btn-primary' : ''}`}
                    onClick={() => toggleStatus(s.id, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!students.length && <div className="p-4 text-sm text-muted-foreground">No students in roster</div>}
        </div>

        <div className="flex justify-end gap-2">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={mark.isPending || Object.keys(records).length === 0}
            onClick={() => mark.mutate()}
          >
            {mark.isPending ? 'Saving...' : `Submit (${Object.keys(records).length} marked)`}
          </button>
        </div>
      </div>
    </div>
  )
}


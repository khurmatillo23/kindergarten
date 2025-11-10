import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import GroupAttendance from './GroupAttendance'

export default function GroupDetailModal({ schoolId, group, onClose, onEnroll }: { schoolId: string, group: any, onClose: () => void, onEnroll: () => void }) {
  const [showAttendance, setShowAttendance] = useState(false)
  const { data } = useQuery({ queryKey: ['group-roster', schoolId, group.id], queryFn: () => schoolAdminService.getGroupRoster(schoolId, group.id) })

  const enrolled = data?.enrolledCount ?? group.enrolledCount ?? 0
  const capacity = data?.capacity ?? group.capacity ?? 0
  const available = data?.available ?? Math.max(0, capacity - enrolled)
  const teachers: string[] = data?.teachers || []
  const students: any[] = data?.students || []

  const close = () => onClose()

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{group.name}</h2>
          <button onClick={close} className="text-sm">Close</button>
        </div>
        <div className="space-y-2">
          <div className="text-sm">Status: {group.status}</div>
          <div className="text-sm">Schedule: {group.schedule || '-'}</div>
          <div className="text-sm">Dates: {group.startDate || '-'} → {group.endDate || '-'}</div>
          <div className="mt-2">
            <div className="text-sm mb-1">Capacity: {enrolled}/{capacity} ({available} available)</div>
            <div className="h-2 bg-gray-200 rounded overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: `${capacity ? Math.min(100, (enrolled / capacity) * 100) : 0}%` }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium mb-2">Teachers</h3>
            <div className="space-y-1 text-sm">{teachers.map((t, i) => <div key={i}>{t}</div>)}</div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Roster</h3>
              <button className="btn btn-sm" onClick={() => exportCsv(students)}>Export CSV</button>
            </div>
            <div className="space-y-1 text-sm max-h-40 overflow-auto">
              {students.map((s, i) => <div key={i}>{s.name || s.id || s.email}</div>)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button className="btn" onClick={() => setShowAttendance(true)}>Mark Attendance</button>
          <button className="btn" onClick={onEnroll}>Enroll</button>
          <button className="btn">Move</button>
          <button className="btn btn-danger">Remove</button>
        </div>
      </div>
      {showAttendance && <GroupAttendance groupId={group.id} onClose={() => setShowAttendance(false)} />}
    </div>
  )
}

function exportCsv(rows: any[]) {
  const header = ['id','name','email']
  const lines = [header.join(',')].concat(rows.map(r => [r.id||'', r.name||'', r.email||''].map(csvCell).join(',')))
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'roster.csv'
  a.click()
}
function csvCell(v: string) {
  const safeValue = String(v).split('"').join('""')
  return `"${safeValue}"`
}



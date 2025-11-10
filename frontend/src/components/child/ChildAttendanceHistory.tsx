import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

export default function ChildAttendanceHistory({ childId }: { childId: string }) {
  const [from, setFrom] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
  const [to, setTo] = useState(new Date().toISOString().split('T')[0])
  const [filter, setFilter] = useState<string>('ALL')

  const { data: attendance, isLoading } = useQuery({
    queryKey: ['child-attendance', childId, from, to],
    queryFn: () => schoolAdminService.getChildAttendance(childId, from, to),
    enabled: !!childId
  })

  const filtered = attendance?.filter((a: any) => filter === 'ALL' || a.status === filter) || []

  const stats = {
    PRESENT: attendance?.filter((a: any) => a.status === 'PRESENT').length || 0,
    ABSENT: attendance?.filter((a: any) => a.status === 'ABSENT').length || 0,
    LATE: attendance?.filter((a: any) => a.status === 'LATE').length || 0,
    EXCUSED: attendance?.filter((a: any) => a.status === 'EXCUSED').length || 0
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Attendance History</h2>
        <select className="border rounded px-3 py-2" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="ALL">All</option>
          <option value="PRESENT">Present</option>
          <option value="ABSENT">Absent</option>
          <option value="LATE">Late</option>
          <option value="EXCUSED">Excused</option>
        </select>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <div className="border rounded p-2 text-center">
          <div className="text-2xl font-bold text-green-600">{stats.PRESENT}</div>
          <div className="text-xs text-muted-foreground">Present</div>
        </div>
        <div className="border rounded p-2 text-center">
          <div className="text-2xl font-bold text-red-600">{stats.ABSENT}</div>
          <div className="text-xs text-muted-foreground">Absent</div>
        </div>
        <div className="border rounded p-2 text-center">
          <div className="text-2xl font-bold text-yellow-600">{stats.LATE}</div>
          <div className="text-xs text-muted-foreground">Late</div>
        </div>
        <div className="border rounded p-2 text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.EXCUSED}</div>
          <div className="text-xs text-muted-foreground">Excused</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <input type="date" className="border rounded px-3 py-2" value={from} onChange={e => setFrom(e.target.value)} />
        <input type="date" className="border rounded px-3 py-2" value={to} onChange={e => setTo(e.target.value)} />
      </div>

      {isLoading && <div>Loading...</div>}
      <div className="border rounded divide-y">
        {filtered.map((a: any) => (
          <div key={a.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{a.date}</div>
              <div className="text-sm text-muted-foreground">Status: {a.status}</div>
              {a.note && <div className="text-sm">{a.note}</div>}
            </div>
            <div className={`px-2 py-1 rounded text-xs ${getStatusColor(a.status)}`}>
              {a.status}
            </div>
          </div>
        ))}
        {!filtered.length && !isLoading && <div className="p-4 text-sm text-muted-foreground">No records</div>}
      </div>
    </div>
  )
}

function getStatusColor(status: string) {
  switch (status) {
    case 'PRESENT': return 'bg-green-100 text-green-800'
    case 'ABSENT': return 'bg-red-100 text-red-800'
    case 'LATE': return 'bg-yellow-100 text-yellow-800'
    case 'EXCUSED': return 'bg-blue-100 text-blue-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}


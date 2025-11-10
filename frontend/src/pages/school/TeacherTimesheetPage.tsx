import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

export default function TeacherTimesheetPage() {
  const teacherId = localStorage.getItem('demo_user_id') || ''
  const qc = useQueryClient()
  const [from, setFrom] = useState(new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
  const [to, setTo] = useState(new Date().toISOString().split('T')[0])

  const { data: history } = useQuery({
    queryKey: ['teacher-timesheet', teacherId, from, to],
    queryFn: () => schoolAdminService.getTeacherTimesheet(teacherId, from, to),
    enabled: !!teacherId
  })

  const checkIn = useMutation({
    mutationFn: () => schoolAdminService.teacherCheckInOut(teacherId, true),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teacher-timesheet', teacherId] })
  })
  const checkOut = useMutation({
    mutationFn: () => schoolAdminService.teacherCheckInOut(teacherId, false),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teacher-timesheet', teacherId] })
  })

  const today = history?.find((h: any) => h.date === new Date().toISOString().split('T')[0])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Timesheet</h1>
        <div className="flex gap-2">
          <button
            className="btn btn-primary"
            disabled={checkIn.isPending || today?.checkIn != null}
            onClick={() => checkIn.mutate()}
          >
            {checkIn.isPending ? 'Checking in...' : 'Check In'}
          </button>
          <button
            className="btn"
            disabled={checkOut.isPending || !today?.checkIn || today?.checkOut != null}
            onClick={() => checkOut.mutate()}
          >
            {checkOut.isPending ? 'Checking out...' : 'Check Out'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <input type="date" className="border rounded px-3 py-2" value={from} onChange={e => setFrom(e.target.value)} />
        <input type="date" className="border rounded px-3 py-2" value={to} onChange={e => setTo(e.target.value)} />
      </div>

      <div className="border rounded divide-y">
        {history?.map((h: any) => (
          <div key={h.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{h.date}</div>
              <div className="text-sm text-muted-foreground">
                {h.checkIn ? `In: ${new Date(h.checkIn).toLocaleTimeString()}` : 'Not checked in'}
                {h.checkOut && ` • Out: ${new Date(h.checkOut).toLocaleTimeString()}`}
                {h.totalHours && ` • ${h.totalHours.toFixed(2)}h`}
              </div>
            </div>
          </div>
        ))}
        {!history?.length && <div className="p-4 text-sm text-muted-foreground">No records</div>}
      </div>
    </div>
  )
}


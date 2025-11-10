import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import GroupCalendar from '../../components/school/GroupCalendar'
import GroupDetailModal from '../../components/school/GroupDetailModal'
import GroupEnrollModal from '../../components/school/GroupEnrollModal'

export default function GroupsListPage() {
  const schoolId = localStorage.getItem('demo_school_id') || localStorage.getItem('current_school_id') || ''
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['school-groups', schoolId], queryFn: () => schoolAdminService.listGroups(schoolId), enabled: !!schoolId })
  const groups = data || []
  const [showDetail, setShowDetail] = useState<null | any>(null)
  const [showEnroll, setShowEnroll] = useState<null | any>(null)
  const [showCreate, setShowCreate] = useState(false)

  const create = useMutation({
    mutationFn: (body: any) => schoolAdminService.createGroup(schoolId, body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['school-groups'] }); setShowCreate(false) }
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Groups</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>New Group</button>
      </div>
      <GroupCalendar groups={groups} onSelect={(g) => setShowDetail(g)} />
      <div className="grid gap-3">
        {groups.map((g: any) => (
          <div key={g.id} className="border rounded p-4 flex items-center justify-between">
            <div>
              <div className="font-semibold cursor-pointer" onClick={() => setShowDetail(g)}>{g.name}</div>
              <div className="text-sm text-muted-foreground">
                {g.startDate || ''} • {g.enrolledCount ?? 0}/{g.capacity ?? 0} • {g.status}
                {g.schoolName && <span> • {g.schoolName}</span>}
                {g.programName && <span> • Program: {g.programName}</span>}
              </div>
              {g.assignedTeacherNames && g.assignedTeacherNames.length > 0 && (
                <div className="text-xs text-gray-600 mt-1">Teachers: {g.assignedTeacherNames.join(', ')}</div>
              )}
            </div>
            <div className="flex gap-2">
              <button className="btn" onClick={() => setShowEnroll(g)}>Enroll</button>
              <button className="btn" onClick={() => schoolAdminService.updateGroupStatus(g.id, g.status === 'OPEN' ? 'CLOSED' : 'OPEN').then(() => qc.invalidateQueries({ queryKey: ['school-groups'] }))}>{g.status === 'OPEN' ? 'Close' : 'Open'}</button>
            </div>
          </div>
        ))}
      </div>

      {showDetail && (
        <GroupDetailModal schoolId={schoolId} group={showDetail} onClose={() => setShowDetail(null)} onEnroll={() => { setShowDetail(null); setShowEnroll(showDetail) }} />
      )}
      {showEnroll && (
        <GroupEnrollModal group={showEnroll} onClose={() => { setShowEnroll(null); qc.invalidateQueries({ queryKey: ['school-groups'] }) }} />
      )}
      {showCreate && (
        <CreateGroupModal onClose={() => setShowCreate(false)} onCreate={(body) => create.mutate(body as any)} />
      )}
    </div>
  )
}

function CreateGroupModal({ onClose, onCreate }: { onClose: () => void, onCreate: (body: Record<string, any>) => void }) {
  const [programs, setPrograms] = useState<any[]>([])
  const schoolId = localStorage.getItem('demo_school_id') || localStorage.getItem('current_school_id') || ''
  useEffect(() => { schoolAdminService.listPrograms(schoolId, 0, 100).then((res: any) => setPrograms(res.items || res)) }, [schoolId])
  const [form, setForm] = useState({ name: '', programId: '', startDate: '', endDate: '', capacity: 20, status: 'OPEN', schedule: '' })
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-xl p-6 space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">New Group</h2><button onClick={onClose} className="text-sm">Close</button></div>
        <div className="grid grid-cols-2 gap-3">
          <input className="border rounded px-3 py-2 col-span-2" placeholder="Group name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select className="border rounded px-3 py-2 col-span-2" value={form.programId} onChange={e => setForm({ ...form, programId: e.target.value })}>
            <option value="">Select program</option>
            {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="date" className="border rounded px-3 py-2" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
          <input type="date" className="border rounded px-3 py-2" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
          <input type="number" className="border rounded px-3 py-2" value={form.capacity} onChange={e => setForm({ ...form, capacity: Number(e.target.value) })} />
          <select className="border rounded px-3 py-2" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
            <option value="OPEN">OPEN</option>
            <option value="CLOSED">CLOSED</option>
            <option value="WAITLIST">WAITLIST</option>
          </select>
          <textarea className="border rounded px-3 py-2 col-span-2" placeholder="Schedule JSON" value={form.schedule} onChange={e => setForm({ ...form, schedule: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.programId || !form.name} onClick={() => onCreate({ ...form, programId: form.programId })}>Create</button>
        </div>
      </div>
    </div>
  )
}



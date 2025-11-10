import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

export default function GroupEnrollModal({ group, onClose }: { group: any, onClose: () => void }) {
  const qc = useQueryClient()
  const [childId, setChildId] = useState('')
  const [planId, setPlanId] = useState('')

  const enroll = useMutation({
    mutationFn: async () => schoolAdminService.enrollInGroup(group.id, { child_id: childId, parent_id: localStorage.getItem('demo_user_id') || undefined, payment_plan_id: planId || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['school-groups'] })
      onClose()
    }
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Enroll to {group.name}</h2>
          <button onClick={onClose} className="text-sm">Close</button>
        </div>
        <input className="border rounded px-3 py-2 w-full" placeholder="Child ID" value={childId} onChange={e => setChildId(e.target.value)} />
        <input className="border rounded px-3 py-2 w-full" placeholder="Payment plan ID (optional)" value={planId} onChange={e => setPlanId(e.target.value)} />
        <div className="flex justify-end gap-2">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={enroll.isPending || !childId} onClick={() => enroll.mutate()}>{enroll.isPending ? 'Enrolling...' : 'Enroll'}</button>
        </div>
      </div>
    </div>
  )
}



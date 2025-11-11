import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { changeApplicationStatus, listSchoolApplicants } from '../lib/api'

export default function AdminApplicants() {
  const [schoolId, setSchoolId] = React.useState('')
  const [status, setStatus] = React.useState('')
  const qc = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['school-applicants', schoolId, status],
    queryFn: () => listSchoolApplicants(schoolId, status || undefined),
    enabled: !!schoolId
  })

  const mutation = useMutation({
    mutationFn: (payload: { id: string; status: string }) => changeApplicationStatus(payload.id, { status: payload.status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['school-applicants'] })
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Applicants</h1>
      <div className="flex gap-2 mb-4">
        <input className="border rounded px-3 py-2" placeholder="School ID (or use school name selector)" value={schoolId} onChange={e => setSchoolId(e.target.value)} />
        <select className="border rounded px-3 py-2" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All</option>
          {['SUBMITTED','UNDER_REVIEW','ACCEPTED','WAITLISTED','CONFIRMED','REJECTED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {isLoading && schoolId && <div className="text-gray-500">Loading…</div>}
      {isError && schoolId && <div className="text-red-600">Failed to load applicants.</div>}
      {data && (
        <div className="overflow-auto border rounded">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">School</th>
                <th className="text-left p-2">Parent</th>
                <th className="text-left p-2">Program</th>
                <th className="text-left p-2">Child</th>
                <th className="text-left p-2">Status</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((a: any) => (
                <tr key={a.id} className="border-t">
                  <td className="p-2 font-mono text-xs">{a.id.substring(0, 8)}</td>
                  <td className="p-2">{a.school_name || a.schoolId?.substring(0, 8) || 'N/A'}</td>
                  <td className="p-2">{a.parent_name || a.parentId?.substring(0, 8) || 'N/A'}</td>
                  <td className="p-2">{a.program_name || a.programId?.substring(0, 8) || 'N/A'}</td>
                  <td className="p-2">{a.childName || a.child_name}</td>
                  <td className="p-2">{a.status}</td>
                  <td className="p-2">
                    <div className="flex gap-2">
                      {['UNDER_REVIEW','ACCEPTED','WAITLISTED','REJECTED'].map(s => (
                        <button key={s} className="px-2 py-1 border rounded text-xs" onClick={() => mutation.mutate({ id: a.id, status: s })}>{s}</button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}



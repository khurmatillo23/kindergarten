import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { createAnnouncement, listLeads, sendMessage } from '../lib/api'
import OnboardingGuide from '../components/OnboardingGuide'
import { useSnackbar } from '../components/SnackbarProvider'

export default function CrmAdmin() {
  const [schoolId, setSchoolId] = useState('')
  const [status, setStatus] = useState('')
  const [messageParentId, setMessageParentId] = useState('')
  const [messageContent, setMessageContent] = useState('')
  const [annTitle, setAnnTitle] = useState('')
  const [annContent, setAnnContent] = useState('')
  const { notify } = useSnackbar()

  const leadsQuery = useQuery({ queryKey: ['crm-leads', schoolId, status], queryFn: () => listLeads(schoolId, status || undefined), enabled: !!schoolId })

  const sendMsg = useMutation({
    mutationFn: () => sendMessage({ schoolId, parentId: messageParentId, content: messageContent }),
    onSuccess: () => { setMessageContent(''); notify('Message sent', 'success') },
    onError: () => notify('Failed to send message', 'error')
  })
  const createAnn = useMutation({
    mutationFn: () => createAnnouncement({ schoolId, title: annTitle, content: annContent }),
    onSuccess: () => { setAnnTitle(''); setAnnContent(''); notify('Announcement created', 'success') },
    onError: () => notify('Failed to create announcement', 'error')
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 grid gap-6">
      <OnboardingGuide userType={'SCHOOL'} />
      <div className="border rounded p-4">
        <h1 className="text-xl font-semibold mb-3">CRM - School Admin</h1>
        <div className="flex gap-2 mb-3">
          <input className="border rounded px-3 py-2" placeholder="School ID" value={schoolId} onChange={e => setSchoolId(e.target.value)} />
          <select className="border rounded px-3 py-2" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {['NEW','CONTACTED','CONVERTED','LOST'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {leadsQuery.isLoading && schoolId && <div className="text-gray-600">Loading leads…</div>}
        {leadsQuery.data && (
          <div className="overflow-auto border rounded">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50"><tr><th className="p-2 text-left">Parent</th><th className="p-2 text-left">Source</th><th className="p-2 text-left">Status</th></tr></thead>
              <tbody>
              {leadsQuery.data.map((l: any) => (
                <tr key={l.id} className="border-t"><td className="p-2">{l.parentId}</td><td className="p-2">{l.source}</td><td className="p-2">{l.status}</td></tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded p-4">
          <h2 className="font-semibold mb-2">Send Message</h2>
          <div className="grid gap-2">
            <input className="border rounded px-3 py-2" placeholder="Parent ID" value={messageParentId} onChange={e => setMessageParentId(e.target.value)} />
            <textarea className="border rounded px-3 py-2" placeholder="Message" value={messageContent} onChange={e => setMessageContent(e.target.value)} />
            <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={() => sendMsg.mutate()} disabled={!schoolId || !messageParentId || !messageContent}>Send</button>
          </div>
        </div>
        <div className="border rounded p-4">
          <h2 className="font-semibold mb-2">Create Announcement</h2>
          <div className="grid gap-2">
            <input className="border rounded px-3 py-2" placeholder="Title" value={annTitle} onChange={e => setAnnTitle(e.target.value)} />
            <textarea className="border rounded px-3 py-2" placeholder="Content" value={annContent} onChange={e => setAnnContent(e.target.value)} />
            <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={() => createAnn.mutate()} disabled={!schoolId || !annTitle}>Publish</button>
          </div>
        </div>
      </div>
    </div>
  )
}




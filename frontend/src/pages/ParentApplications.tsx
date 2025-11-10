import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listMyApplications, createInvoice, type ApplicationSummary, type InvoiceDto } from '../lib/api'

export default function ParentApplications() {
  const qc = useQueryClient()
  const { data, isLoading, isError } = useQuery({ queryKey: ['my-applications'], queryFn: listMyApplications })

  const payMutation = useMutation<InvoiceDto, unknown, ApplicationSummary>({
    mutationFn: (app) => {
      if (!app.parentId || !app.schoolId) {
        return Promise.reject(new Error('Missing identifiers'))
      }
      return createInvoice({
        applicationId: app.id,
        parentId: app.parentId,
        schoolId: app.schoolId,
        amount: 100000,
        currency: 'UZS'
      })
    },
    onSuccess: (invoice) => {
      if (invoice.paymentUrl) {
        window.open(invoice.paymentUrl, '_blank')
      }
      setTimeout(() => qc.invalidateQueries({ queryKey: ['my-applications'] }), 1000)
    }
  })

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">My Applications</h1>
      {isLoading && <div className="text-gray-500">Loading…</div>}
      {isError && <div className="text-red-600">Failed to load applications.</div>}
      {data && (
        <div className="overflow-auto border rounded">
          <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">School</th>
                <th className="text-left p-2">Program</th>
                <th className="text-left p-2">Child</th>
                <th className="text-left p-2">Status</th>
                <th className="text-right p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((app) => (
                <tr key={app.id} className="border-t">
                  <td className="p-2 font-mono text-xs">{app.id}</td>
                  <td className="p-2">{app.schoolName || app.schoolId || 'N/A'}</td>
                  <td className="p-2">{app.programName || app.programId || 'N/A'}</td>
                  <td className="p-2">{app.childName}</td>
                  <td className="p-2">{app.status}</td>
                  <td className="p-2 text-right">
                    {(app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW') && (
                      <button
                        className="px-2 py-1 border rounded text-xs"
                        onClick={() => payMutation.mutate(app)}
                        disabled={payMutation.isPending || !app.parentId || !app.schoolId}
                      >
                        {payMutation.isPending ? 'Processing…' : 'Pay'}
                      </button>
                    )}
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



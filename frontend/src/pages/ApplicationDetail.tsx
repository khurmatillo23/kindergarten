import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getApplication, createInvoice, type InvoiceDto } from '../lib/api'
import MediaUploader from '../components/MediaUploader'
import PageHead from '../components/PageHead'

function normaliseApplication(app: any) {
  return {
    ...app,
    schoolId: app.schoolId ?? app.school_id,
    schoolName: app.schoolName ?? app.school_name,
    programId: app.programId ?? app.program_id,
    programName: app.programName ?? app.program_name,
    parentId: app.parentId ?? app.parent_id,
    parentName: app.parentName ?? app.parent_name,
    childName: app.childName ?? app.child_name
  }
}

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['application', id],
    queryFn: () => getApplication(id!).then(normaliseApplication),
    enabled: !!id
  })

  const payMutation = useMutation<InvoiceDto, Error, void>({
    mutationFn: async () => {
      if (!id || !data?.parentId || !data?.schoolId) {
        throw new Error('Application information is incomplete')
      }

      return createInvoice({
        applicationId: id,
        parentId: data.parentId,
        schoolId: data.schoolId,
        amount: 100000,
        currency: 'UZS',
      })
    },
    onSuccess: (invoice) => {
      if (invoice.paymentUrl) {
        window.open(invoice.paymentUrl, '_blank', 'noopener')
      }
      setTimeout(() => qc.invalidateQueries({ queryKey: ['application', id] }), 1500)
    },
  })

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-10 text-gray-500">Loading…</div>
  if (isError || !data) return <div className="max-w-4xl mx-auto px-4 py-10 text-red-600">Failed to load application.</div>

  return (
    <>
      <PageHead title={`Application ${data.id}`} description="Application details and media uploads" />
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">Application {data.id}</h1>
          <div className="text-gray-700 mb-2">
            <div>School: <span className="font-medium">{data.schoolName || data.schoolId || 'N/A'}</span></div>
            <div>Program: <span className="font-medium">{data.programName || data.programId || 'N/A'}</span></div>
            <div>Parent: <span className="font-medium">{data.parentName || data.parentId || 'N/A'}</span></div>
            <div>Child: <span className="font-medium">{data.childName}</span></div>
          </div>
          <div className="mb-6">Status: <span className="font-medium">{data.status}</span></div>
          {(data.status === 'SUBMITTED' || data.status === 'UNDER_REVIEW') && (
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded"
              onClick={() => payMutation.mutate()}
              disabled={payMutation.isPending}
            >
              {payMutation.isPending ? 'Processing…' : 'Pay'}
            </button>
          )}
          <button className="ml-3 px-3 py-2 border rounded" onClick={() => qc.invalidateQueries({ queryKey: ['application', id] })}>Refresh Status</button>
        </div>

        {/* Media Upload Section */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Upload Media for Application</h2>
          <MediaUploader 
            ownerId={id!} 
            ownerType="APPLICATION"
            onUploadComplete={(mediaId) => {
              console.log('Media uploaded for application:', mediaId)
            }}
          />
        </div>
      </div>
    </>
  )
}



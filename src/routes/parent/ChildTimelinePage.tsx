import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import MediaUploader from '../../components/MediaUploader'
import PageHead from '../../components/PageHead'

export default function ChildTimelinePage() {
  const { id } = useParams()
  const { data, isLoading } = useQuery({ queryKey: ['child-timeline', id], queryFn: () => parentService.getTimeline(id!) })
  if (isLoading) return <div className="text-gray-500">Loading…</div>
  return (
    <>
      <PageHead title="Child Timeline" description="View and upload media for your child" />
      <div className="space-y-6">
        {/* Media Upload Section */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Upload Media</h2>
          <MediaUploader 
            ownerId={id!} 
            ownerType="CHILD"
            onUploadComplete={(mediaId) => {
              console.log('Media uploaded:', mediaId)
            }}
          />
        </div>

        {/* Timeline */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Timeline</h2>
          <div className="relative pl-4">
            <div className="absolute left-1 top-0 bottom-0 w-px bg-gray-200" />
            <ul className="space-y-4">
              {(data ?? []).map((item: any) => (
                <li key={item.id} className="relative">
                  <div className="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-primary" />
                  <div className="ml-2">
                    <div className="text-sm text-gray-500">{new Date(item.createdAt || item.date).toLocaleDateString()}</div>
                    <div className="font-medium">{item.title || item.type}</div>
                    {item.description && <div className="text-sm text-gray-700">{item.description}</div>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}



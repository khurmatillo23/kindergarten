import { useMutation, useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import { Button } from '../../components/ui/button'

export default function ParentNotificationsPage() {
  const { data, refetch, isLoading } = useQuery({ queryKey: ['parent-notifications'], queryFn: () => parentService.listNotifications() })
  const mutation = useMutation({ mutationFn: (ids: string[]) => parentService.markNotificationsRead(ids), onSuccess: () => refetch() })
  if (isLoading) return <div className="text-gray-500">Loading…</div>
  const unreadIds = (data ?? []).filter(n => !n.isRead).map(n => n.id)
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Button onClick={() => mutation.mutate(unreadIds)} disabled={unreadIds.length === 0}>Mark All as Read</Button></div>
      <ul className="space-y-2">
        {data?.map(n => (
          <li key={n.id} className={`p-3 rounded border ${n.isRead ? 'bg-white' : 'bg-yellow-50'}`}>
            <div className="text-sm text-gray-500">{new Date(n.createdAt).toLocaleString()}</div>
            <div>{n.message}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}



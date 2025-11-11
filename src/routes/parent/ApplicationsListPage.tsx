import { useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import { Card, CardContent } from '../../components/ui/card'

export default function ApplicationsListPage() {
  const { data, isLoading } = useQuery({ queryKey: ['parent-apps'], queryFn: () => parentService.listApplications() })
  if (isLoading) return <div className="text-gray-500">Loading…</div>
  return (
    <div className="grid gap-3">
      {data?.map((a: any) => (
        <Card key={a.id}><CardContent className="p-4 flex items-center justify-between">
          <div>
            <div className="font-semibold">{a.school_name || a.schoolId || 'School'}</div>
            <div className="text-sm text-gray-600">
              {a.program_name && <span>Program: {a.program_name} • </span>}
              Status: {a.status}
            </div>
            <div className="text-xs text-gray-500 mt-1">Child: {a.child_name || a.childName}</div>
          </div>
          <a href={`/parent/applications/${a.id}`} className="text-primary text-sm">View</a>
        </CardContent></Card>
      ))}
    </div>
  )
}



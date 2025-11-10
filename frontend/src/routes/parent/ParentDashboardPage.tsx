import { useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import { Card, CardContent } from '../../components/ui/card'

export default function ParentDashboardPage() {
  const { data: profile } = useQuery({ queryKey: ['parent-profile'], queryFn: () => parentService.getProfile() })
  const { data: apps } = useQuery({ queryKey: ['parent-apps'], queryFn: () => parentService.listApplications() })
  const { data: invoices } = useQuery({ queryKey: ['parent-invoices'], queryFn: () => parentService.listInvoices() })
  const { data: children } = useQuery({ queryKey: ['parent-children'], queryFn: () => parentService.listChildren() })
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Stat title="Total Applications" value={apps?.length ?? 0} />
        <Stat title="Active Children" value={children?.length ?? 0} />
        <Stat title="Upcoming Payments" value={(invoices ?? []).filter(i => i.status !== 'PAID').length} />
      </div>
      <Card><CardContent className="p-4">Welcome{profile?.fullName ? `, ${profile.fullName}` : ''} 👋</CardContent></Card>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickAction href="/parent/children" label="Add Child" />
        <QuickAction href="/parent/applications" label="Apply to School" />
        <QuickAction href="/parent/bookings" label="Book Tour" />
      </div>
    </div>
  )
}

function Stat({ title, value }: { title: string; value: number }) {
  return <Card><CardContent className="p-4"><div className="text-sm text-gray-500">{title}</div><div className="text-2xl font-semibold">{value}</div></CardContent></Card>
}
function QuickAction({ href, label }: { href: string; label: string }) {
  return <a href={href} className="block"><Card><CardContent className="p-4 text-center font-medium hover:opacity-90 transition">{label}</CardContent></Card></a>
}



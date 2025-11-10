import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import { schoolService } from '../../api/school.service'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { AsyncNameSelect } from '../../components/NameSelect'

export default function BookingsPage() {
  const { data, refetch, isLoading } = useQuery({ queryKey: ['parent-bookings'], queryFn: () => parentService.listBookings() })
  const mutation = useMutation({ mutationFn: (body: any) => parentService.createBooking(body), onSuccess: () => refetch() })
  const [selectedSchoolId, setSelectedSchoolId] = useState('')
  
  return (
    <div className="space-y-4">
      <form onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        const formData = Object.fromEntries(fd.entries()) as any
        formData.schoolId = selectedSchoolId || formData.schoolId
        mutation.mutate(formData)
      }} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <AsyncNameSelect
          fetchItems={() => schoolService.getPublicSchools({ page: 0, size: 100 }).then(res => 
            res.items.map(s => ({ id: s.id, name: s.name }))
          )}
          value={selectedSchoolId}
          onValueChange={(id) => setSelectedSchoolId(id)}
          placeholder="Select School"
        />
        <Input name="date" placeholder="YYYY-MM-DD" required />
        <Input name="time" placeholder="HH:MM" required />
        <Button type="submit" disabled={mutation.isPending || !selectedSchoolId}>Book Tour</Button>
      </form>
      {isLoading ? <div className="text-gray-500">Loading…</div> : (
        <div className="grid gap-3">
          {data?.map(b => (
            <Card key={b.id}><CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="font-semibold">{b.date} {b.time}</div>
                <div className="text-sm text-gray-600">{b.status}</div>
              </div>
            </CardContent></Card>
          ))}
        </div>
      )}
    </div>
  )
}



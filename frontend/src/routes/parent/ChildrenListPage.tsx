import { useMutation, useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { useState } from 'react'
import { Input } from '../../components/ui/input'

export default function ChildrenListPage() {
  const { data, refetch, isLoading } = useQuery({ queryKey: ['parent-children'], queryFn: () => parentService.listChildren() })
  const [open, setOpen] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex justify-between"><h2 className="text-xl font-semibold">Children</h2><Button onClick={() => setOpen(true)}>Add Child</Button></div>
      {isLoading ? <div className="text-gray-500">Loading…</div> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((c: any) => (
            <Card key={c.id}><CardContent className="p-4">
              <div className="font-semibold">{c.name}</div>
              <div className="text-sm text-gray-600">{c.educationStage || ''}</div>
              {c.parentName && <div className="text-xs text-gray-500 mt-1">Parent: {c.parentName}</div>}
              <a href={`/parent/child/${c.id}/timeline`} className="text-primary text-sm">View timeline</a>
            </CardContent></Card>
          ))}
        </div>
      )}
      {open && <ChildFormModal onClose={() => setOpen(false)} onSaved={() => { setOpen(false); refetch() }} />}
    </div>
  )
}

function ChildFormModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const mutation = useMutation({ mutationFn: (body: any) => parentService.addChild(body), onSuccess: onSaved })
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const body = Object.fromEntries(fd.entries()) as any
    mutation.mutate(body)
  }
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-4 space-y-3">
        <h3 className="font-semibold text-lg">Add Child</h3>
        <form onSubmit={onSubmit} className="grid gap-3">
          <Input name="name" placeholder="Full name" required />
          <Input name="birthdate" placeholder="YYYY-MM-DD" required />
          <Input name="gender" placeholder="Gender" />
          <div className="flex gap-2 justify-end"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={mutation.isPending}>Save</Button></div>
        </form>
      </div>
    </div>
  )
}



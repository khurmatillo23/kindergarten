import { useMutation, useQuery } from '@tanstack/react-query'
import { parentService, ParentProfileDto } from '../../api/parent.service'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Button } from '../../components/ui/button'

export default function ParentProfilePage() {
  const { data, isLoading } = useQuery({ queryKey: ['parent-profile'], queryFn: () => parentService.getProfile() })
  const mutation = useMutation({ mutationFn: (body: Partial<ParentProfileDto>) => parentService.updateProfile(body) })
  if (isLoading) return <div className="text-gray-500">Loading…</div>
  const p = data!
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    mutation.mutate(Object.fromEntries(fd.entries()) as any)
  }
  return (
    <Card><CardContent className="p-4">
      <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field name="fullName" label="Full Name" defaultValue={p.fullName} />
        <Field name="email" label="Email" defaultValue={p.email} />
        <Field name="phone" label="Phone" defaultValue={p.phone} />
        <Field name="address" label="Address" defaultValue={p.address} />
        <Field name="city" label="City" defaultValue={p.city} />
        <Field name="region" label="Region" defaultValue={p.region} />
        <div className="sm:col-span-2"><Button type="submit" disabled={mutation.isPending}>Save</Button></div>
      </form>
    </CardContent></Card>
  )
}

function Field(props: { name: string; label: string; defaultValue?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-gray-600">{props.label}</span>
      <Input name={props.name} defaultValue={props.defaultValue || ''} />
    </label>
  )
}



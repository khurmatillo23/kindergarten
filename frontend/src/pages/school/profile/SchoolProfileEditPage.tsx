import { useMutation, useQuery } from '@tanstack/react-query'
import { schoolService } from '../../../api/school.service'
import { schoolAdminService } from '../../../api/schoolAdmin.service'
import { Card, CardContent } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { Button } from '../../../components/ui/button'

export default function SchoolProfileEditPage() {
  const schoolId = localStorage.getItem('demo_school_id') || ''
  const { data } = useQuery({ queryKey: ['school-me', schoolId], queryFn: () => schoolService.getSchoolById(schoolId), enabled: !!schoolId })
  const mutation = useMutation({ mutationFn: (body: any) => schoolAdminService.updateProfile(schoolId, body) })
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const obj: any = Object.fromEntries(fd.entries())
    obj.locationLat = obj.locationLat ? Number(obj.locationLat) : undefined
    obj.locationLng = obj.locationLng ? Number(obj.locationLng) : undefined
    schoolAdminService.updateProfile(schoolId, obj)
  }
  return (
    <Card><CardContent className="p-4">
      <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field name="name" label="Name" defaultValue={data?.name} />
        <Field name="contactEmail" label="Email" defaultValue={data?.contactEmail} />
        <Field name="contactPhone" label="Phone" defaultValue={data?.contactPhone} />
        <Field name="address" label="Address" defaultValue={data?.address} />
        <Field name="city" label="City" defaultValue={data?.city} />
        <Field name="district" label="District" defaultValue={data?.district} />
        <Field name="locationLat" label="Latitude" defaultValue={String(data?.locationLat ?? '')} />
        <Field name="locationLng" label="Longitude" defaultValue={String(data?.locationLng ?? '')} />
        <div className="sm:col-span-2"><label className="text-sm text-gray-600">Social Links (JSON)</label><textarea name="socialLinksJson" className="w-full border rounded p-2 text-sm" defaultValue="{}" /></div>
        <div className="sm:col-span-2"><label className="text-sm text-gray-600">Opening Hours (JSON)</label><textarea name="openingHoursJson" className="w-full border rounded p-2 text-sm" defaultValue="{}" /></div>
        <div className="sm:col-span-2"><Button type="submit" disabled={mutation.isPending}>Save Changes</Button></div>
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



import { useMutation, useQuery } from '@tanstack/react-query'
import { schoolService } from '../../../api/school.service'
import { schoolAdminService } from '../../../api/schoolAdmin.service'
import { Card, CardContent } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'

export default function SchoolSettingsPage() {
  const schoolId = localStorage.getItem('demo_school_id') || ''
  const { data } = useQuery({ queryKey: ['school-me', schoolId], queryFn: () => schoolService.getSchoolById(schoolId), enabled: !!schoolId })
  const mutation = useMutation({ mutationFn: (body: any) => schoolAdminService.updateSettings(schoolId, body) })
  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const body: any = Object.fromEntries(fd.entries())
    body.verified = !!body.verified
    body.premium = !!body.premium
    body.sponsoredRank = body.sponsoredRank ? Number(body.sponsoredRank) : undefined
    mutation.mutate(body)
  }
  return (
    <Card><CardContent className="p-4">
      <form onSubmit={onSave} className="grid gap-4 max-w-md">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="verified" defaultChecked={data?.verified} /> Verified</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="premium" /> Premium</label>
        <label className="grid gap-1 text-sm"><span className="text-gray-600">Sponsored rank</span><input className="border rounded p-2" name="sponsoredRank" type="number" /></label>
        <Button type="submit" disabled={mutation.isPending}>Save</Button>
      </form>
    </CardContent></Card>
  )
}



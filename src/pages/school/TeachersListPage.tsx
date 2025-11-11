import { useMemo, useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import { useSearchParams, Link } from 'react-router-dom'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'

type Teacher = {
  id: string
  schoolId: string
  fullName: string
  role: string
  photoUrl?: string
  yearsExperience?: number
  languagesJson?: string
  specializationsJson?: string
}

function TeacherCard({ teacher }: { teacher: Teacher }) {
  const languages = useMemo(() => {
    try { return teacher.languagesJson ? JSON.parse(teacher.languagesJson) as string[] : [] } catch { return [] }
  }, [teacher.languagesJson])
  return (
    <Link to={`/school/teachers/${teacher.id}`} className="border rounded-lg p-4 hover:shadow-md transition">
      <div className="flex items-center gap-4">
        <img src={teacher.photoUrl || 'https://placehold.co/64x64'} alt={teacher.fullName} className="w-16 h-16 rounded-full object-cover" />
        <div>
          <div className="font-semibold">{teacher.fullName}</div>
          <div className="text-sm text-muted-foreground">{teacher.role}{teacher.yearsExperience ? ` • ${teacher.yearsExperience} yrs` : ''}</div>
          {!!languages?.length && <div className="text-xs mt-1">Languages: {languages.join(', ')}</div>}
        </div>
      </div>
    </Link>
  )
}

export default function TeachersListPage() {
  const [searchParams] = useSearchParams()
  const schoolId = searchParams.get('schoolId') || localStorage.getItem('current_school_id') || ''
  const [q, setQ] = useState('')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['teachers', schoolId],
    queryFn: () => schoolAdminService.listTeachers(schoolId),
    enabled: !!schoolId,
  })

  useEffect(() => {
    if (!schoolId) {
      toast.error('Missing schoolId')
    }
  }, [schoolId])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Teachers & Staff</h1>
        <Link to="/school/teachers/new" className="btn btn-primary">New Teacher</Link>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or role" className="w-full border rounded-md px-3 py-2" />
      {isLoading && <LoadingSpinner text="Loading teachers..." />}
      {isError && <div className="text-red-500">Failed to load teachers</div>}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data || [])
          .filter((t: any) => !q || t.fullName.toLowerCase().includes(q.toLowerCase()) || t.role.toLowerCase().includes(q.toLowerCase()))
          .map((t: Teacher) => <TeacherCard key={t.id} teacher={t} />)}
      </div>
    </div>
  )
}



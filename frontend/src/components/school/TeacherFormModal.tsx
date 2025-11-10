import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function TeacherFormModal() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const schoolId = searchParams.get('schoolId') || localStorage.getItem('current_school_id') || ''

  const [form, setForm] = useState({
    full_name: '',
    role: 'TEACHER',
    photo_url: '',
    years_experience: 0,
    languages: [] as string[],
    specializations: [] as string[],
    salary_type: 'MONTHLY',
    salary_amount: 0,
    bank_info: '',
    hire_date: '',
  })

  const createMutation = useMutation({
    mutationFn: async () => schoolAdminService.createTeacher(schoolId!, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers', schoolId] })
      navigate('/school/teachers')
    }
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">New Teacher</h2>
          <button onClick={() => navigate(-1)} className="text-sm">Close</button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input placeholder="Full name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="border rounded px-3 py-2 col-span-2" />
          <input placeholder="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="border rounded px-3 py-2" />
          <input placeholder="Photo URL" value={form.photo_url} onChange={e => setForm({ ...form, photo_url: e.target.value })} className="border rounded px-3 py-2" />
          <input type="number" placeholder="Years experience" value={form.years_experience} onChange={e => setForm({ ...form, years_experience: Number(e.target.value) })} className="border rounded px-3 py-2" />
          <input placeholder="Languages (comma)" onChange={e => setForm({ ...form, languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} className="border rounded px-3 py-2 col-span-2" />
          <input placeholder="Specializations (comma)" onChange={e => setForm({ ...form, specializations: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} className="border rounded px-3 py-2 col-span-2" />
          <select value={form.salary_type} onChange={e => setForm({ ...form, salary_type: e.target.value })} className="border rounded px-3 py-2">
            <option value="MONTHLY">Monthly</option>
            <option value="HOURLY">Hourly</option>
            <option value="CONTRACT">Contract</option>
          </select>
          <input type="number" placeholder="Salary amount" value={form.salary_amount} onChange={e => setForm({ ...form, salary_amount: Number(e.target.value) })} className="border rounded px-3 py-2" />
          <input placeholder="Bank info (encrypted)" value={form.bank_info} onChange={e => setForm({ ...form, bank_info: e.target.value })} className="border rounded px-3 py-2 col-span-2" />
          <input type="date" value={form.hire_date} onChange={e => setForm({ ...form, hire_date: e.target.value })} className="border rounded px-3 py-2" />
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={() => navigate(-1)} className="btn">Cancel</button>
          <button onClick={() => createMutation.mutate()} disabled={createMutation.isPending} className="btn btn-primary">{createMutation.isPending ? 'Saving...' : 'Create'}</button>
        </div>
      </div>
    </div>
  )
}



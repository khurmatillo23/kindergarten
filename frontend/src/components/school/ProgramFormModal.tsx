import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

type ProgramForm = {
  name: string
  description?: string
  focus_tags?: string[]
  age_min?: number
  age_max?: number
  duration_months?: number
  standard_fee?: number
  billing_cycle?: 'MONTHLY' | 'TERM' | 'YEARLY'
  schedule_json?: string
  max_capacity?: number
  materials_fee?: number
  currency?: string
}

export default function ProgramFormModal({ schoolId, onClose, initial, programId }: { schoolId: string, onClose: () => void, initial?: any, programId?: string }) {
  const qc = useQueryClient()
  const [form, setForm] = useState<ProgramForm>({
    name: '',
    description: '',
    focus_tags: [],
    age_min: undefined,
    age_max: undefined,
    duration_months: undefined,
    standard_fee: undefined,
    billing_cycle: 'MONTHLY',
    schedule_json: '',
    max_capacity: undefined,
    materials_fee: 0,
    currency: 'UZS'
  })

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || '',
        description: initial.description || '',
        focus_tags: parseJsonArray(initial.focusTagsJson),
        age_min: initial.ageMin ?? undefined,
        age_max: initial.ageMax ?? undefined,
        duration_months: initial.durationMonths ?? undefined,
        standard_fee: (initial.standardFee ?? initial.feeMonthly) ?? undefined,
        billing_cycle: (initial.billingCycle as any) || 'MONTHLY',
        schedule_json: initial.scheduleJson || '',
        max_capacity: initial.maxCapacity ?? undefined,
        materials_fee: initial.materialsFee ?? 0,
        currency: initial.currency || 'UZS'
      })
    }
  }, [initial])

  const create = useMutation({
    mutationFn: () => schoolAdminService.createProgram(schoolId, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['school-programs'] })
      onClose()
    }
  })
  const update = useMutation({
    mutationFn: () => schoolAdminService.updateProgram(programId!, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['school-programs'] })
      onClose()
    }
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{programId ? 'Edit Program' : 'New Program'}</h2>
          <button onClick={onClose} className="text-sm">Close</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input className="border rounded px-3 py-2 col-span-2" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <textarea className="border rounded px-3 py-2 col-span-2" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input className="border rounded px-3 py-2 col-span-2" placeholder="Focus tags (comma)" onChange={e => setForm({ ...form, focus_tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
          <input className="border rounded px-3 py-2" type="number" placeholder="Age min" value={form.age_min ?? ''} onChange={e => setForm({ ...form, age_min: numOrUndef(e.target.value) })} />
          <input className="border rounded px-3 py-2" type="number" placeholder="Age max" value={form.age_max ?? ''} onChange={e => setForm({ ...form, age_max: numOrUndef(e.target.value) })} />
          <input className="border rounded px-3 py-2" type="number" placeholder="Duration (months)" value={form.duration_months ?? ''} onChange={e => setForm({ ...form, duration_months: numOrUndef(e.target.value) })} />
          <input className="border rounded px-3 py-2" type="number" placeholder="Standard fee" value={form.standard_fee ?? ''} onChange={e => setForm({ ...form, standard_fee: numOrUndef(e.target.value) })} />
          <select className="border rounded px-3 py-2" value={form.billing_cycle} onChange={e => setForm({ ...form, billing_cycle: e.target.value as any })}>
            <option value="MONTHLY">Monthly</option>
            <option value="TERM">Term</option>
            <option value="YEARLY">Yearly</option>
          </select>
          <input className="border rounded px-3 py-2" placeholder="Currency" value={form.currency ?? ''} onChange={e => setForm({ ...form, currency: e.target.value })} />
          <input className="border rounded px-3 py-2" type="number" placeholder="Max capacity" value={form.max_capacity ?? ''} onChange={e => setForm({ ...form, max_capacity: numOrUndef(e.target.value) })} />
          <input className="border rounded px-3 py-2" type="number" placeholder="Materials fee" value={form.materials_fee ?? ''} onChange={e => setForm({ ...form, materials_fee: numOrUndef(e.target.value) })} />
          <textarea className="border rounded px-3 py-2 col-span-2" placeholder="Schedule JSON" value={form.schedule_json ?? ''} onChange={e => setForm({ ...form, schedule_json: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="btn">Cancel</button>
          {programId ? (
            <button onClick={() => update.mutate()} disabled={update.isPending} className="btn btn-primary">{update.isPending ? 'Saving...' : 'Save'}</button>
          ) : (
            <button onClick={() => create.mutate()} disabled={create.isPending} className="btn btn-primary">{create.isPending ? 'Saving...' : 'Create'}</button>
          )}
        </div>
      </div>
    </div>
  )
}

function parseJsonArray(v?: string) { try { return v ? JSON.parse(v) : [] } catch { return [] } }
function numOrUndef(v: string): number | undefined { const n = Number(v); return isNaN(n) ? undefined : n }



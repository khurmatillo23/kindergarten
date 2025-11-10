import { useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'

export default function ProgramCard({ program, onEdit }: { program: any, onEdit: (p: any) => void }) {
  const qc = useQueryClient()
  const del = useMutation({
    mutationFn: () => schoolAdminService.deleteProgram(program.id),
    onMutate: async () => {
      const keys = qc.getQueryCache().findAll({ queryKey: ['school-programs'] })
      const prev = keys.map(k => ({ key: k.queryKey, data: qc.getQueryData<any>(k.queryKey) }))
      keys.forEach(k => {
        const cur = qc.getQueryData<any>(k.queryKey)
        if (cur?.items) qc.setQueryData(k.queryKey, { ...cur, items: cur.items.filter((x: any) => x.id !== program.id), total: Math.max(0, (cur.total ?? 1) - 1) })
      })
      return { prev }
    },
    onError: (_err, _v, ctx) => {
      ctx?.prev?.forEach((p: any) => qc.setQueryData(p.key, p.data))
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['school-programs'] })
  })

  const tags = safeJson(program.focusTagsJson)
  const age = program.ageMin != null && program.ageMax != null ? `${program.ageMin}-${program.ageMax}` : program.ageGroup
  const fee = program.standardFee ?? program.feeMonthly

  return (
    <div className="border rounded-lg p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="font-semibold">{program.name}</div>
        <div className="text-sm text-muted-foreground">{fee ? `${fee} ${program.currency || ''}` : ''}</div>
      </div>
      <div className="text-sm">Age: {age || '-'}</div>
      {tags?.length ? <div className="flex flex-wrap gap-1">{tags.map((t: string, i: number) => <span key={i} className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{t}</span>)}</div> : null}
      <div className="flex items-center justify-end gap-2 pt-2">
        <button onClick={() => onEdit(program)} className="btn btn-sm">Edit</button>
        <button onClick={() => del.mutate()} disabled={del.isPending} className="btn btn-sm btn-danger">{del.isPending ? 'Deleting...' : 'Delete'}</button>
      </div>
    </div>
  )
}

function safeJson(v?: string) { try { return v ? JSON.parse(v) : [] } catch { return [] } }



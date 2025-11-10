import React from 'react'

export type FiltersState = {
  city?: string
  district?: string
  curriculum?: string
  language?: string
  age_group?: string
  min_fee?: number
  max_fee?: number
}

type Props = {
  value: FiltersState
  onChange: (next: FiltersState) => void
}

export default function Filters({ value, onChange }: Props) {
  const debounced = React.useRef<number>()
  const set = (k: keyof FiltersState, v: any) => {
    const next = { ...value, [k]: v }
    window.clearTimeout(debounced.current)
    debounced.current = window.setTimeout(() => onChange(next), 300)
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <input className="border rounded px-3 py-2" placeholder="City" value={value.city || ''} onChange={e => set('city', e.target.value)} />
      <input className="border rounded px-3 py-2" placeholder="District" value={value.district || ''} onChange={e => set('district', e.target.value)} />
      <input className="border rounded px-3 py-2" placeholder="Curriculum" value={value.curriculum || ''} onChange={e => set('curriculum', e.target.value)} />
      <input className="border rounded px-3 py-2" placeholder="Language" value={value.language || ''} onChange={e => set('language', e.target.value)} />
      <input className="border rounded px-3 py-2" placeholder="Age group" value={value.age_group || ''} onChange={e => set('age_group', e.target.value)} />
      <div className="flex gap-2">
        <input type="number" min={0} className="border rounded px-3 py-2 w-full" placeholder="Min fee" value={value.min_fee ?? ''} onChange={e => set('min_fee', e.target.value ? Number(e.target.value) : undefined)} />
        <input type="number" min={0} className="border rounded px-3 py-2 w-full" placeholder="Max fee" value={value.max_fee ?? ''} onChange={e => set('max_fee', e.target.value ? Number(e.target.value) : undefined)} />
      </div>
    </div>
  )
}



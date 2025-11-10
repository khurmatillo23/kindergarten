import { useMemo } from 'react'

export default function GroupCalendar({ groups, onSelect }: { groups: any[], onSelect: (g: any) => void }) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const firstDay = new Date(year, month, 1)
  const start = startOfWeek(firstDay)
  const weeks = 6
  const days = [...Array(weeks * 7)].map((_, i) => addDays(start, i))

  const byDay = useMemo(() => {
    const map = new Map<string, any[]>()
    groups.forEach(g => {
      const d = g.startDate ? new Date(g.startDate) : null
      if (!d) return
      const key = keyForDate(d)
      const arr = map.get(key) || []
      arr.push(g)
      map.set(key, arr)
    })
    return map
  }, [groups])

  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((d, idx) => {
        const k = keyForDate(d)
        const items = byDay.get(k) || []
        const isOther = d.getMonth() !== month
        return (
          <div key={idx} className={`border rounded p-2 min-h-[110px] ${isOther ? 'opacity-50' : ''}`}>
            <div className="text-xs text-muted-foreground">{d.getDate()}</div>
            <div className="flex flex-col gap-1 mt-1">
              {items.slice(0,3).map((g: any) => (
                <button key={g.id} onClick={() => onSelect(g)} className="text-xs text-left bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded">
                  {g.name}
                </button>
              ))}
              {items.length > 3 && <div className="text-[10px] text-muted-foreground">+{items.length - 3} more</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function startOfWeek(d: Date) { const c = new Date(d); const dow = c.getDay(); c.setDate(c.getDate() - ((dow + 6) % 7)); c.setHours(0,0,0,0); return c }
function addDays(d: Date, n: number) { const c = new Date(d); c.setDate(c.getDate() + n); return c }
function keyForDate(d: Date) { return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` }



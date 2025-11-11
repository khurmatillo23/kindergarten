import { useEffect, useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog'
import { Button } from '../../../components/ui/button'
import { Label } from '../../../components/ui/label'
import { SchoolFilters, DEFAULT_FILTERS } from '../types'
import { Checkbox, FormControlLabel, Slider, Switch } from '@mui/material'

const PROGRAM_TAGS = ['Montessori', 'STEM', 'STEAM', 'Language Immersion', 'Arts Focus', 'Sports Academy', 'International Baccalaureate']
const LANGUAGES = ['English', 'Uzbek', 'Russian', 'Arabic', 'Kazakh', 'French']
const FACILITIES = ['Meals', 'Playground', 'Transport', 'Swimming Pool', 'Library', 'Nurse', 'Security']

interface FiltersPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: SchoolFilters
  onApply: (filters: SchoolFilters) => void
  onReset: () => void
}

export function FiltersPanel({ open, onOpenChange, filters, onApply, onReset }: FiltersPanelProps) {
  const [localFilters, setLocalFilters] = useState<SchoolFilters>(filters)

  useEffect(() => {
    if (open) {
      setLocalFilters(filters)
    }
  }, [open, filters])

  const ageRange = useMemo(() => localFilters.ageRange ?? DEFAULT_FILTERS.ageRange!, [localFilters.ageRange])

  const handleVectorToggle = (key: 'programTags' | 'languages' | 'facilities', value: string) => {
    setLocalFilters((prev) => {
      const list = new Set(prev[key])
      if (list.has(value)) {
        list.delete(value)
      } else {
        list.add(value)
      }
      return { ...prev, [key]: Array.from(list) as string[] }
    })
  }

  const handleApply = () => {
    onApply({ ...localFilters })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-0 shadow-xl">
        <DialogHeader className="sticky top-0 z-10 border-b border-gray-100 bg-white/95 px-6 py-5 backdrop-blur">
          <DialogTitle className="text-xl font-semibold text-gray-900">Advanced Filters</DialogTitle>
        </DialogHeader>

        <div className="space-y-8 px-6 py-6">
          <section className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">Age Range</Label>
            <Slider
              value={ageRange}
              onChange={(_, value) => setLocalFilters((prev) => ({ ...prev, ageRange: value as [number, number] }))}
              valueLabelDisplay="auto"
              min={1}
              max={18}
              getAriaLabel={() => 'Age range'}
              sx={{
                color: '#2563EB',
                '& .MuiSlider-thumb': { borderRadius: '8px' },
              }}
            />
            <div className="flex justify-between text-sm text-gray-500">
              <span>{ageRange[0]} years</span>
              <span>{ageRange[1]} years</span>
            </div>
          </section>

          <section className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">Monthly Fee Range (UZS)</Label>
            <Slider
              value={[localFilters.minFee ?? 500000, localFilters.maxFee ?? 4000000]}
              onChange={(_, value) => {
                const [min, max] = value as number[]
                setLocalFilters((prev) => ({ ...prev, minFee: min, maxFee: max }))
              }}
              valueLabelDisplay="auto"
              min={200000}
              max={7000000}
              step={50000}
              sx={{ color: '#2563EB' }}
            />
            <div className="flex justify-between text-sm text-gray-500">
              <span>{formatCurrency(localFilters.minFee ?? 500000)}</span>
              <span>{formatCurrency(localFilters.maxFee ?? 4000000)}</span>
            </div>
          </section>

          <section className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">Programs</Label>
            <div className="grid grid-cols-2 gap-2">
              {PROGRAM_TAGS.map((tag) => (
                <FormControlLabel
                  key={tag}
                  label={tag}
                  control={<Checkbox checked={localFilters.programTags.includes(tag)} onChange={() => handleVectorToggle('programTags', tag)} size="small" />}
                />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">Languages</Label>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGES.map((lang) => (
                <FormControlLabel
                  key={lang}
                  label={lang}
                  control={<Checkbox checked={localFilters.languages.includes(lang)} onChange={() => handleVectorToggle('languages', lang)} size="small" />}
                />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">Facilities</Label>
            <div className="grid grid-cols-2 gap-2">
              {FACILITIES.map((facility) => (
                <FormControlLabel
                  key={facility}
                  label={facility}
                  control={<Checkbox checked={localFilters.facilities.includes(facility)} onChange={() => handleVectorToggle('facilities', facility)} size="small" />}
                />
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
            <FormControlLabel
              control={
                <Switch
                  checked={localFilters.verifiedOnly ?? false}
                  onChange={(_, checked) => setLocalFilters((prev) => ({ ...prev, verifiedOnly: checked }))}
                  color="primary"
                />
              }
              label="Verified only"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={localFilters.featuredOnly ?? false}
                  onChange={(_, checked) => setLocalFilters((prev) => ({ ...prev, featuredOnly: checked }))}
                  color="primary"
                />
              }
              label="Featured only"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(localFilters.minRating)}
                  onChange={(_, checked) => setLocalFilters((prev) => ({ ...prev, minRating: checked ? 4 : undefined }))}
                  color="primary"
                />
              }
              label={localFilters.minRating ? `Rating ≥ ${localFilters.minRating}` : 'Boost top rated'}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(localFilters.minReviews)}
                  onChange={(_, checked) => setLocalFilters((prev) => ({ ...prev, minReviews: checked ? 10 : undefined }))}
                  color="primary"
                />
              }
              label={localFilters.minReviews ? `≥ ${localFilters.minReviews} reviews` : 'Prioritize reviewed'}
            />
          </section>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
            <Button variant="ghost" className="rounded-xl" onClick={onReset}>
              Reset
            </Button>
            <Button className="rounded-xl bg-primary text-white hover:bg-primary/90" onClick={handleApply}>
              Apply Filters
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function formatCurrency(value: number) {
  if (!value) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0,
  }).format(value)
}


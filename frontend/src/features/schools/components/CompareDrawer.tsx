import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, Star, Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui/button'
import { PublicSchoolListItem } from '../../../api/school.service'

interface CompareDrawerProps {
  schools: PublicSchoolListItem[]
  onRemove: (schoolId: string) => void
  onClear: () => void
}

export function CompareDrawer({ schools, onRemove, onClear }: CompareDrawerProps) {
  return (
    <AnimatePresence>
      {schools.length > 0 && (
        <motion.div
          className="fixed bottom-0 left-0 right-0 z-40 mx-auto w-full max-w-5xl rounded-t-3xl border border-gray-200 bg-white/95 p-6 shadow-2xl backdrop-blur"
          initial={{ y: 320, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 320, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 250, damping: 25 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Compare Schools</h3>
              <p className="text-sm text-gray-500">Select up to 3 schools to review fees, programs, and facilities side-by-side.</p>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full" onClick={onClear}>
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {schools.map((school) => (
              <div key={school.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">{school.name}</h4>
                    <p className="text-xs text-gray-500">{school.city}{school.district ? ` • ${school.district}` : ''}</p>
                  </div>
                  <button className="rounded-full bg-gray-100 p-1" onClick={() => onRemove(school.id)}>
                    <X className="h-4 w-4 text-gray-500" />
                  </button>
                </div>

                <div className="mt-3 space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-1 text-[13px] font-medium text-gray-800">
                    Tuition: {formatCurrency(school.minMonthlyFee)} - {formatCurrency(school.maxMonthlyFee)}
                  </div>
                  <div className="flex items-center gap-1 font-medium text-amber-500">
                    <Star className="h-3.5 w-3.5" /> {school.rating ? school.rating.toFixed(1) : '—'} ({school.reviewsCount ?? 0} reviews)
                  </div>
                  {school.programTags.length > 0 && (
                    <div>
                      <span className="font-medium text-gray-700">Programs:</span>
                      <p className="mt-1 line-clamp-2 text-gray-500">{school.programTags.join(', ')}</p>
                    </div>
                  )}
                  {school.facilities.length > 0 && (
                    <div>
                      <span className="font-medium text-gray-700">Facilities:</span>
                      <p className="mt-1 line-clamp-2 text-gray-500">{school.facilities.join(', ')}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button asChild variant="outline" className="rounded-xl text-xs">
                    <Link to={`/schools/${school.id}`}>Visit Page</Link>
                  </Button>
                  <Button asChild className="rounded-xl bg-primary text-xs text-white hover:bg-primary/90">
                    <Link to={`/apply?schoolId=${school.id}`}>Apply Now</Link>
                  </Button>
                </div>
              </div>
            ))}
            {Array.from({ length: Math.max(0, 3 - schools.length) }).map((_, index) => (
              <div key={`placeholder-${index}`} className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 text-sm text-gray-400">
                Add school to compare
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function formatCurrency(value?: number) {
  if (!value) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0,
  }).format(value)
}


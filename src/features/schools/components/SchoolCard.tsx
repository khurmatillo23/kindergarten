import { memo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, MapPin, Star, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '../../../components/ui/button'
import { Badge } from '../../../components/ui/badge'
import { ImageWithShimmer } from '../../../components/ui/shimmer'
import { PublicSchoolListItem } from '../../../api/school.service'

interface SchoolCardProps {
  school: PublicSchoolListItem
  onCompareToggle: (school: PublicSchoolListItem) => void
  isSelected?: boolean
  onHoverChange?: (schoolId: string | null) => void
}

export const SchoolCard = memo(({ school, onCompareToggle, isSelected = false, onHoverChange }: SchoolCardProps) => {
  const priceLabel = typeof school.minMonthlyFee === 'number' && typeof school.maxMonthlyFee === 'number'
    ? `${formatCurrency(school.minMonthlyFee)} - ${formatCurrency(school.maxMonthlyFee)}`
    : 'Contact for fees'

  const ratingLabel = school.rating ? school.rating.toFixed(1) : '—'

  return (
    <motion.div
      layout
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onHoverStart={() => onHoverChange?.(school.id)}
      onHoverEnd={() => onHoverChange?.(null)}
      className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white/90 shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-lg"
    >
      <div className="relative">
        <ImageWithShimmer
          src={school.thumbnailUrl || `https://placehold.co/640x360?text=${encodeURIComponent(school.name)}`}
          alt={school.name}
          aspectRatio="video"
          className="w-full"
        />
        {school.featured && (
          <Badge className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-600 shadow">
            <Sparkles className="h-3 w-3" /> Featured
          </Badge>
        )}
        <button
          type="button"
          onClick={() => onCompareToggle(school)}
          className={`absolute right-4 top-4 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wide shadow transition hover:bg-primary hover:text-white ${isSelected ? 'bg-primary text-white hover:bg-primary/90' : ''}`}
        >
          {isSelected ? 'Selected' : 'Compare'}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-gray-900">{school.name}</h3>
              {school.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-600">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
              <MapPin className="h-3.5 w-3.5" />
              {school.city}{school.district ? ` • ${school.district}` : ''}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-3 py-2 text-right">
            <div className="flex items-center justify-end gap-1 text-sm font-semibold text-amber-500">
              <Star className="h-4 w-4" />
              {ratingLabel}
            </div>
            <p className="text-[11px] text-gray-500">{school.reviewsCount ?? 0} reviews</p>
          </div>
        </div>

        {school.shortDescription && (
          <p className="line-clamp-2 text-sm text-gray-600">{school.shortDescription}</p>
        )}

        <div className="flex flex-wrap gap-2">
          {school.programTags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="rounded-full bg-primary/5 text-[12px] font-medium text-primary">
              {tag}
            </Badge>
          ))}
          {school.programTags.length > 3 && (
            <Badge variant="outline" className="rounded-full text-[12px] text-gray-500">
              +{school.programTags.length - 3}
            </Badge>
          )}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{priceLabel}</span>
          {typeof school.distanceKm === 'number' && (
            <span className="flex items-center gap-1 text-xs uppercase tracking-wide text-gray-400">
              <CheckCircle2 className="h-3 w-3" /> {school.distanceKm.toFixed(1)} km away
            </span>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-3">
          <Button asChild variant="outline" className="rounded-xl">
            <Link to={`/schools/${school.id}`}>View Profile</Link>
          </Button>
          <Button asChild className="rounded-xl bg-primary text-white hover:bg-primary/90">
            <Link to={`/apply?schoolId=${school.id}`}>Apply</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  )
})

SchoolCard.displayName = 'SchoolCard'

function formatCurrency(value: number) {
  if (!value) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0,
  }).format(value)
}


import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useInfiniteQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Filter, LayoutGrid, Map as MapIcon, RefreshCw, Search, SlidersHorizontal } from 'lucide-react'

import { PagedResult } from '../../../api/base.service'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'
import { Badge } from '../../../components/ui/badge'

import { schoolService, PublicSchoolListItem, PublicSchoolQueryParams } from '../../../api/school.service'
import { CompareDrawer } from '../components/CompareDrawer'
import { FiltersPanel } from '../components/FiltersPanel'
import { LoadingSkeletonGrid } from '../components/LoadingSkeleton'
import { SchoolCard } from '../components/SchoolCard'
import { SchoolMapView } from '../components/SchoolMapView'
import { DEFAULT_FILTERS, SchoolFilters, ViewMode } from '../types'

const SORT_OPTIONS: Array<{ value: SchoolFilters['sort']; label: string }> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'distance', label: 'Distance' },
  { value: 'rating', label: 'Rating' },
  { value: 'priceAsc', label: 'Price: Low to High' },
  { value: 'priceDesc', label: 'Price: High to Low' },
  { value: 'popularity', label: 'Popularity' },
]

export function SchoolDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFiltersFromParams(searchParams), [searchParams])

  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [isFiltersOpen, setFiltersOpen] = useState(false)
  const [compareList, setCompareList] = useState<PublicSchoolListItem[]>([])
  const [keywordInput, setKeywordInput] = useState(filters.keyword ?? '')
  const debouncedKeyword = useDebouncedValue(keywordInput, 350)

  const updateFilters = useCallback(
    (next: SchoolFilters) => {
      const paramsObject = buildSearchParams(next)
      const currentObject = Object.fromEntries(searchParams.entries())
      if (!areParamsEqual(currentObject, paramsObject)) {
        setSearchParams(paramsObject, { replace: true })
      }
    },
    [searchParams, setSearchParams],
  )

  useEffect(() => {
    setKeywordInput(filters.keyword ?? '')
  }, [filters.keyword])

  useEffect(() => {
    if ((filters.keyword ?? '') !== debouncedKeyword) {
      updateFilters({ ...filters, keyword: debouncedKeyword })
    }
  }, [debouncedKeyword, filters, updateFilters])

  const queryFilters = useMemo<PublicSchoolQueryParams>(() => mapFiltersToQuery(filters), [filters])

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<PagedResult<PublicSchoolListItem>, Error>({
    queryKey: ['public-schools', queryFilters],
    initialPageParam: 0,
    queryFn: ({ pageParam = 0 }) => {
      const pageNumber = typeof pageParam === 'number' ? pageParam : 0
      return schoolService.getPublicSchools({ ...queryFilters, page: pageNumber })
    },
    getNextPageParam: (lastPage) => (lastPage.hasMore ? (lastPage.page ?? 0) + 1 : undefined),
    staleTime: 1000 * 30,
  })

  const schools = useMemo<PublicSchoolListItem[]>(
    () => data?.pages.flatMap((page) => page.items ?? []) ?? [],
    [data]
  )
  const totalResults = data?.pages?.[0]?.total ?? 0

  useEffect(() => {
    if (isError && error instanceof Error) {
      toast.error(error.message || 'Unable to load schools right now')
    }
  }, [isError, error])

  const handleApplyFilters = (nextFilters: SchoolFilters) => {
    updateFilters({ ...filters, ...nextFilters, keyword: keywordInput })
  }

  const handleResetFilters = () => {
    setKeywordInput('')
    setCompareList([])
    updateFilters({ ...DEFAULT_FILTERS, keyword: '' })
  }

  const handleSortChange = (value: string) => {
    updateFilters({ ...filters, sort: value as SchoolFilters['sort'] })
  }

  const handleCompareToggle = (school: PublicSchoolListItem) => {
    setCompareList((prev) => {
      if (prev.some((item) => item.id === school.id)) {
        return prev.filter((item) => item.id !== school.id)
      }
      if (prev.length >= 3) {
        toast.error('You can compare up to 3 schools at a time')
        return prev
      }
      return [...prev, school]
    })
  }

  const handleRemoveCompare = (schoolId: string) => {
    setCompareList((prev) => prev.filter((school) => school.id !== schoolId))
  }

  const activeFilters = useMemo(() => deriveActiveFilters(filters), [filters])

  const isEmpty = !isLoading && schools.length === 0

  return (
    <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pb-32 pt-8 sm:px-6 lg:px-8">
      <div className="sticky top-16 z-30 -mx-4 border-b border-gray-100 bg-white/85 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex w-full flex-1 items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search by school name or tag"
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                className="h-11 rounded-2xl bg-white pl-11"
              />
            </div>
            <Button
              variant="outline"
              className="hidden h-11 rounded-2xl border-gray-200 bg-white font-medium text-gray-700 hover:border-primary hover:text-primary md:inline-flex"
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
            </Button>
            <div className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white p-1 shadow-sm">
              <ToggleButton value="list" active={viewMode === 'list'} onClick={() => setViewMode('list')}>
                <LayoutGrid className="h-4 w-4" />
              </ToggleButton>
              <ToggleButton value="map" active={viewMode === 'map'} onClick={() => setViewMode('map')}>
                <MapIcon className="h-4 w-4" />
              </ToggleButton>
            </div>
            <Select value={filters.sort ?? 'relevance'} onValueChange={handleSortChange}>
              <SelectTrigger className="hidden h-11 w-44 rounded-2xl border-gray-200 bg-white font-medium text-gray-700 hover:border-primary hover:text-primary md:flex">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border border-gray-100">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value ?? 'relevance'}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              className="hidden h-11 rounded-2xl text-sm text-gray-500 hover:text-primary md:inline-flex"
              onClick={() => updateFilters({ ...DEFAULT_FILTERS, keyword: keywordInput })}
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Reset
            </Button>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeFilters.map((filterChip) => (
              <Badge
                key={filterChip.key}
                variant="secondary"
                className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                {filterChip.label}
                <button
                  type="button"
                  className="rounded-full bg-primary/20 p-0.5"
                  onClick={() => updateFilters(filterChip.onRemove(filters))}
                >
                  ×
                </button>
              </Badge>
            ))}
            <Button variant="ghost" size="sm" className="text-xs text-gray-500 hover:text-primary" onClick={handleResetFilters}>
              Clear all
            </Button>
          </div>
        )}
        <Button
          variant="outline"
          className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl border-gray-200 bg-white font-medium text-gray-700 hover:border-primary hover:text-primary md:hidden"
          onClick={() => setFiltersOpen(true)}
        >
          <Filter className="mr-2 h-4 w-4" /> Filters
        </Button>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          {isLoading
            ? 'Loading schools…'
            : totalResults > 0
              ? `Showing ${schools.length} of ${totalResults} verified schools`
              : 'No schools found'}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'list' ? (
          <motion.div
            key="list-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {isLoading && <LoadingSkeletonGrid />}

            {!isLoading && !isEmpty && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {schools.map((school: PublicSchoolListItem) => (
                  <SchoolCard
                    key={school.id}
                    school={school}
                    onCompareToggle={handleCompareToggle}
                    isSelected={compareList.some((item) => item.id === school.id)}
                  />
                ))}
              </div>
            )}

            {isEmpty && (
              <EmptyState onReset={handleResetFilters} />
            )}

            {hasNextPage && !isLoading && (
              <div className="flex justify-center">
                <Button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="rounded-full bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary/90"
                >
                  {isFetchingNextPage ? 'Loading…' : 'Load more schools'}
                </Button>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="map-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
          >
            <SchoolMapView schools={schools} />
          </motion.div>
        )}
      </AnimatePresence>

      <CompareDrawer schools={compareList} onRemove={handleRemoveCompare} onClear={() => setCompareList([])} />

      <FiltersPanel
        open={isFiltersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />
    </div>
  )
}

function deriveActiveFilters(filters: SchoolFilters) {
  const chips: Array<{ key: string; label: string; onRemove: (curr: SchoolFilters) => SchoolFilters }> = []
  if (filters.city) {
    chips.push({
      key: 'city',
      label: `City: ${filters.city}`,
      onRemove: (curr) => ({ ...curr, city: '', district: '' }),
    })
  }
  if (filters.programTags.length) {
    chips.push({
      key: `programs-${filters.programTags.join('-')}`,
      label: `${filters.programTags.length} program${filters.programTags.length > 1 ? 's' : ''}`,
      onRemove: (curr) => ({ ...curr, programTags: [] }),
    })
  }
  if (filters.languages.length) {
    chips.push({ key: `langs-${filters.languages.join('-')}`, label: `Languages: ${filters.languages.join(', ')}`, onRemove: (curr) => ({ ...curr, languages: [] }) })
  }
  if (filters.facilities.length) {
    chips.push({ key: `fac-${filters.facilities.join('-')}`, label: `${filters.facilities.length} facilities`, onRemove: (curr) => ({ ...curr, facilities: [] }) })
  }
  if (filters.verifiedOnly) {
    chips.push({ key: 'verified', label: 'Verified only', onRemove: (curr) => ({ ...curr, verifiedOnly: false }) })
  }
  if (filters.featuredOnly) {
    chips.push({ key: 'featured', label: 'Featured', onRemove: (curr) => ({ ...curr, featuredOnly: false }) })
  }
  if (filters.sort && filters.sort !== 'relevance') {
    const label = SORT_OPTIONS.find((option) => option.value === filters.sort)?.label ?? 'Custom sort'
    chips.push({ key: 'sort', label, onRemove: (curr) => ({ ...curr, sort: 'relevance' }) })
  }
  return chips
}

function parseFiltersFromParams(params: URLSearchParams): SchoolFilters {
  const programTags = parseListParam(params.get('programTags'))
  const languages = parseListParam(params.get('languages'))
  const facilities = parseListParam(params.get('facilities'))
  const ageMin = parseNumber(params.get('ageMin')) ?? DEFAULT_FILTERS.ageRange?.[0]
  const ageMax = parseNumber(params.get('ageMax')) ?? DEFAULT_FILTERS.ageRange?.[1]

  return {
    keyword: params.get('keyword') ?? '',
    city: params.get('city') ?? '',
    district: params.get('district') ?? '',
    programTags,
    languages,
    facilities,
    minFee: parseNumber(params.get('minFee')) ?? undefined,
    maxFee: parseNumber(params.get('maxFee')) ?? undefined,
    ageRange: [ageMin ?? 2, ageMax ?? 12],
    verifiedOnly: parseBoolean(params.get('verified')),
    featuredOnly: parseBoolean(params.get('featured')),
    minRating: parseNumber(params.get('minRating')) ?? undefined,
    minReviews: parseNumber(params.get('minReviews')) ?? undefined,
    lat: parseNumber(params.get('lat')) ?? undefined,
    lng: parseNumber(params.get('lng')) ?? undefined,
    radiusKm: parseNumber(params.get('radiusKm')) ?? undefined,
    sort: (params.get('sort') as SchoolFilters['sort']) ?? 'relevance',
  }
}

function buildSearchParams(filters: SchoolFilters) {
  const params: Record<string, string> = {}
  const safe = { ...filters }

  if (safe.keyword) params.keyword = safe.keyword
  if (safe.city) params.city = safe.city
  if (safe.district) params.district = safe.district
  if (safe.programTags.length) params.programTags = safe.programTags.join(',')
  if (safe.languages.length) params.languages = safe.languages.join(',')
  if (safe.facilities.length) params.facilities = safe.facilities.join(',')
  if (safe.minFee) params.minFee = String(safe.minFee)
  if (safe.maxFee) params.maxFee = String(safe.maxFee)
  if (safe.ageRange) {
    params.ageMin = String(safe.ageRange[0])
    params.ageMax = String(safe.ageRange[1])
  }
  if (safe.verifiedOnly) params.verified = 'true'
  if (safe.featuredOnly) params.featured = 'true'
  if (safe.minRating) params.minRating = String(safe.minRating)
  if (safe.minReviews) params.minReviews = String(safe.minReviews)
  if (safe.lat) params.lat = String(safe.lat)
  if (safe.lng) params.lng = String(safe.lng)
  if (safe.radiusKm) params.radiusKm = String(safe.radiusKm)
  if (safe.sort && safe.sort !== 'relevance') params.sort = safe.sort
  return params
}

function mapFiltersToQuery(filters: SchoolFilters): PublicSchoolQueryParams {
  const [ageMin, ageMax] = filters.ageRange ?? DEFAULT_FILTERS.ageRange!
  return {
    keyword: filters.keyword || undefined,
    city: filters.city || undefined,
    district: filters.district || undefined,
    programTags: filters.programTags,
    languages: filters.languages,
    facilities: filters.facilities,
    minFee: filters.minFee,
    maxFee: filters.maxFee,
    ageMin,
    ageMax,
    verified: filters.verifiedOnly ? true : undefined,
    featured: filters.featuredOnly ? true : undefined,
    minRating: filters.minRating,
    minReviews: filters.minReviews,
    lat: filters.lat,
    lng: filters.lng,
    radiusKm: filters.radiusKm,
    sort: filters.sort ?? 'relevance',
    size: 12,
  }
}

function parseListParam(value: string | null): string[] {
  if (!value) return []
  return value.split(',').map((item) => item.trim()).filter(Boolean)
}

function parseNumber(value: string | null): number | undefined {
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function parseBoolean(value: string | null): boolean {
  return value === 'true'
}

function areParamsEqual(current: Record<string, string>, next: Record<string, string>) {
  const currentKeys = Object.keys(current)
  const nextKeys = Object.keys(next)
  if (currentKeys.length !== nextKeys.length) return false
  return currentKeys.every((key) => current[key] === next[key])
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])
  return debounced
}

function ToggleButton({ value, active, onClick, children }: { value: string; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-2xl border transition ${
        active ? 'border-primary bg-primary/10 text-primary' : 'border-transparent text-gray-500 hover:text-primary'
      }`}
      aria-pressed={active}
      aria-label={`Show ${value} view`}
    >
      {children}
    </button>
  )
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-white py-16 text-center shadow-sm">
      <div className="text-5xl">📭</div>
      <h3 className="mt-4 text-xl font-semibold text-gray-900">No schools match these filters</h3>
      <p className="mt-2 max-w-md text-sm text-gray-500">Try broadening your search or resetting the filters to explore more verified schools and kindergartens.</p>
      <Button onClick={onReset} className="mt-6 rounded-full bg-primary px-6 text-white hover:bg-primary/90">
        Reset filters
      </Button>
    </div>
  )
}


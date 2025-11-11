import { Suspense } from 'react'
import { useParams, NavLink, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { schoolService, PublicSchoolDetails } from '../../../api/school.service'
import { mediaService } from '../../../api/media.service'
import { tourService } from '../../../api/tour.service'
import { Card, CardContent } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'
import PhotoSphereViewer from '../../../components/PhotoSphereViewer'

function useSchoolDetails(id: string) {
  return useQuery({
    queryKey: ['public-school-details', id],
    queryFn: () => schoolService.getPublicSchoolDetails(id),
    staleTime: 30_000,
    retry: 2,
    retryDelay: 1000,
  })
}

const tabs = [
  { key: 'about', label: 'About' },
  { key: 'programs', label: 'Programs' },
  { key: 'groups', label: 'Groups' },
  { key: 'teachers', label: 'Teachers' },
  { key: 'media', label: 'Media' },
  { key: 'posts', label: 'Posts' },
  { key: 'reviews', label: 'Reviews' },
]

export function SchoolProfilePage() {
  const params = useParams()
  const id = params.id || params.schoolId!
  const { data, isLoading, error } = useSchoolDetails(id!)

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center py-12">
          <div className="text-red-600 mb-2">Failed to load school details</div>
          <div className="text-sm text-gray-500">{error instanceof Error ? error.message : 'Unknown error'}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      <SchoolHero details={data} loading={isLoading} />
      <div className="sticky top-16 z-20 -mx-4 bg-white/80 backdrop-blur px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-b">
        <nav className="flex gap-4 overflow-x-auto py-3">
          {tabs.map(t => (
            <NavLink key={t.key} to={`?tab=${t.key}`} className={({ isActive }) => `px-3 py-1.5 rounded-full text-sm ${isActive ? 'bg-primary text-white' : 'text-gray-600 hover:text-primary'}`}>
              {t.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="py-6">
        <Suspense fallback={<div className="text-gray-500">Loading…</div>}>
          <SectionRouter id={id!} />
        </Suspense>
      </div>
    </div>
  )
}

function SchoolHero({ details, loading }: { details?: PublicSchoolDetails; loading: boolean }) {
  const { id } = useParams()
  const navigate = useNavigate()
  
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="h-48 sm:h-64 w-full bg-gradient-to-r from-primary/15 to-purple-300/20" />
          <div className="p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h1 className="text-2xl font-bold">{loading ? 'Loading…' : details?.name}</h1>
                <div className="text-sm text-gray-600">{details?.city}, {details?.district}</div>
              </div>
              <div className="flex items-center gap-2">
                {details?.verified && (<span className="px-2 py-1 rounded bg-green-50 text-green-700 border border-green-200 text-xs">Verified</span>)}
                {id && (
                  <Button
                    onClick={() => navigate(`/apply?schoolId=${id}`)}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Apply to School
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function SectionRouter({ id }: { id: string }) {
  const searchParams = new URLSearchParams(window.location.search)
  const tab = searchParams.get('tab') || 'about'
  switch (tab) {
    case 'programs':
      return <ProgramsSection id={id} />
    case 'groups':
      return <GroupsSection id={id} />
    case 'teachers':
      return <TeachersSection id={id} />
    case 'media':
      return <MediaSection id={id} />
    case 'posts':
      return <PostsSection id={id} />
    case 'reviews':
      return <div className="text-gray-600">Reviews coming soon…</div>
    default:
      return <AboutSection id={id} />
  }
}

function AboutSection({ id }: { id: string }) {
  const { data, isLoading } = useSchoolDetails(id)
  if (isLoading) return <div className="text-gray-500">Loading…</div>
  return (
    <div className="grid gap-4">
      <Card><CardContent className="p-4">{data?.shortDescription || 'No description available.'}</CardContent></Card>
    </div>
  )
}

function ProgramsSection({ id }: { id: string }) {
  const navigate = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['public-programs', id], queryFn: () => schoolService.getPublicSchoolPrograms(id) })
  if (isLoading) return <div className="text-gray-500">Loading programs…</div>
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {data?.items.map(p => (
        <Card key={p.id}><CardContent className="p-4">
          <div className="font-semibold">{p.name}</div>
          <div className="text-sm text-gray-600">{p.ageRange} • {p.durationMonths ? `${p.durationMonths} mo` : ''}</div>
          <div className="text-sm text-gray-800 mt-1">{p.feeMonthly ? `${p.feeMonthly.toLocaleString()} UZS / mo` : '—'}</div>
          <div className="mt-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/apply?schoolId=${id}&programId=${p.id}`)}
            >
              Apply to This Program
            </Button>
          </div>
        </CardContent></Card>
      ))}
    </div>
  )
}

function GroupsSection({ id }: { id: string }) {
  const { data: groupsData, isLoading: groupsLoading } = useQuery({ queryKey: ['public-groups', id], queryFn: () => schoolService.getPublicSchoolGroups(id) })
  
  if (groupsLoading) return <div className="text-gray-500">Loading groups…</div>
  
  return (
    <div className="grid gap-3">
      {groupsData?.items.map((g) => (
        <Card key={g.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="font-semibold">{g.name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {g.ageGroup || 'Age group TBA'}
                  {g.schedule && <span> • {g.schedule}</span>}
                </div>
                {(() => {
                  const teacherIds = Array.isArray(g.assignedTeacherIds) ? g.assignedTeacherIds : []
                  if (teacherIds.length === 0) return null
                  return (
                  <div className="text-sm text-gray-500 mt-2">
                    <span className="font-medium">Teachers: </span>
                    {teacherIds.map((teacherId, idx) => (
                      <span key={teacherId}>
                        {teacherId.substring(0, 8)}
                        {idx < teacherIds.length - 1 && ', '}
                      </span>
                    ))}
                  </div>
                  )
                })()}
              </div>
              <div className="text-sm text-gray-700 font-medium">
                {g.enrolledCount || 0}/{g.capacity || 0}
              </div>
            </div>
            {g.status && (
              <div className="mt-2">
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    g.status === 'OPEN'
                      ? 'bg-green-100 text-green-700'
                      : g.status === 'CLOSED'
                      ? 'bg-gray-100 text-gray-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {g.status}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function TeachersSection({ id }: { id: string }) {
  const { data, isLoading } = useQuery({ queryKey: ['public-teachers', id], queryFn: () => schoolService.getPublicSchoolTeachers(id) })
  if (isLoading) return <div className="text-gray-500">Loading teachers…</div>
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {data?.items.map(t => (
        <Card key={t.id}><CardContent className="p-4">
          <div className="font-semibold">{t.name}</div>
          <div className="text-sm text-gray-600">{t.role}</div>
          <div className="text-sm text-gray-600">{t.experienceYears ? `${t.experienceYears} yrs` : ''}</div>
        </CardContent></Card>
      ))}
    </div>
  )
}

function MediaSection({ id }: { id: string }) {
  // Check for 360 tour first
  const { data: tour, isLoading: tourLoading } = useQuery({
    queryKey: ['tour', id],
    queryFn: () => tourService.getTour(id),
    retry: 1
  })

  // Use school service to get public media (already filtered for approved only)
  const { data: mediaData, isLoading } = useQuery({ 
    queryKey: ['public-school-media', id], 
    queryFn: () => schoolService.getPublicSchoolMedia(id),
    retry: 1
  })
  
  // Fallback: also try mediaService directly if school service doesn't work
  const { data: fallbackMedia, isLoading: fallbackLoading } = useQuery({ 
    queryKey: ['school-media-fallback', id], 
    queryFn: () => mediaService.getSchoolMedia(id),
    enabled: !mediaData && !isLoading,
    retry: 1
  })
  
  const isLoadingMedia = isLoading || fallbackLoading || tourLoading
  
  if (isLoadingMedia) return <div className="text-gray-500">Loading media…</div>
  
  // If 360 tour exists, show it prominently
  if (tour && tour.nodes && tour.nodes.length > 0) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">360° Virtual Tour</h3>
          <PhotoSphereViewer nodes={tour.nodes} />
        </div>
        
        {/* Regular media gallery below */}
        {(() => {
          let displayMedia: any[] = []
          if (mediaData?.items && mediaData.items.length > 0) {
            displayMedia = mediaData.items
          } else if (fallbackMedia) {
            displayMedia = fallbackMedia.filter(m => m.approved).map(m => ({
              type: m.type?.toLowerCase() || 'image',
              url: m.thumbnailUrl || m.fileUrl,
              description: m.filename
            }))
          }
          
          if (displayMedia.length > 0) {
            return (
              <div>
                <h3 className="text-lg font-semibold mb-2">Gallery</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {displayMedia.map((m, idx) => (
                    <div key={m.id || idx} className="aspect-video bg-gray-100 rounded overflow-hidden relative group">
                      {m.type === 'video' || m.type === 'VIDEO' ? (
                        <video src={m.url} className="w-full h-full object-cover" controls />
                      ) : (
                        <img 
                          src={m.url} 
                          alt={m.description || 'Media'} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            if (m.url && target.src !== m.url) {
                              target.src = m.url
                            } else {
                              target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50" y="50" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
                            }
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          }
          return null
        })()}
      </div>
    )
  }
  
  // No tour - show regular media gallery
  let displayMedia: any[] = []
  if (mediaData?.items && mediaData.items.length > 0) {
    displayMedia = mediaData.items
  } else if (fallbackMedia) {
    displayMedia = fallbackMedia.filter(m => m.approved).map(m => ({
      type: m.type?.toLowerCase() || 'image',
      url: m.thumbnailUrl || m.fileUrl,
      description: m.filename
    }))
  }
  
  if (displayMedia.length === 0) {
    return <div className="text-gray-500 text-center py-8">No media available yet.</div>
  }
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
      {displayMedia.map((m, idx) => (
        <div key={m.id || idx} className="aspect-video bg-gray-100 rounded overflow-hidden relative group">
          {m.type === 'video' || m.type === 'VIDEO' ? (
            <video src={m.url} className="w-full h-full object-cover" controls />
          ) : (
            <img 
              src={m.url} 
              alt={m.description || 'Media'} 
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                if (m.url && target.src !== m.url) {
                  target.src = m.url
                } else {
                  target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50" y="50" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
                }
              }}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function PostsSection({ id }: { id: string }) {
  const { data, isLoading } = useQuery({ queryKey: ['public-posts', id], queryFn: () => schoolService.getPublicSchoolPosts(id) })
  if (isLoading) return <div className="text-gray-500">Loading posts…</div>
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {data?.items.map(p => (
        <Card key={p.id}><CardContent className="p-4">
          <div className="text-xs text-gray-500 mb-1">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ''}</div>
          <div className="font-semibold">{p.title}</div>
          <div className="text-sm text-gray-600 line-clamp-3 mt-1">{p.content}</div>
        </CardContent></Card>
      ))}
    </div>
  )
}



import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { fetchSchool, fetchAnnouncements, listReviews, addReview } from '../lib/api'
import { schoolService } from '../api/school.service'
import MediaUploader from '../components/MediaUploader'
import { useTranslation } from 'react-i18next'

export default function SchoolDetail() {
  const { t } = useTranslation('common')
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, isError, error } = useQuery({ 
    queryKey: ['school', id], 
    queryFn: () => fetchSchool(id!),
    retry: 1
  })

  const [galleryUrls, setGalleryUrls] = React.useState<string[]>([])
  const [announcements, setAnnouncements] = React.useState<any[]>([])
  const [reviews, setReviews] = React.useState<any[]>([])
  const [rating, setRating] = React.useState(5)
  const [comment, setComment] = React.useState('')
  const parentId = localStorage.getItem('demo_user_id') || ''

  // All hooks must be called before any early returns!
  React.useEffect(() => {
    if (!data?.id) return
    let mounted = true

    schoolService.getPublicSchoolMedia(data.id, 0, 16)
      .then((media) => {
        if (mounted) {
          const urls = media.items
            ?.map((item) => item.url)
            .filter((url): url is string => Boolean(url)) ?? []
          setGalleryUrls(urls)
        }
      })
      .catch((mediaError) => console.error('Media error:', mediaError))

    fetchAnnouncements(data.id).then(setAnnouncements).catch((annError) => console.error('Announcements error:', annError))
    listReviews(data.id).then(setReviews).catch((reviewsError) => console.error('Reviews error:', reviewsError))
    return () => { mounted = false }
  }, [data?.id])

  const reviewMutation = useMutation({
    mutationFn: () => data ? addReview({ schoolId: data.id, parentId, rating, comment }) : Promise.reject('No data'),
    onSuccess: async () => {
      if (data) {
        setComment('')
        setRating(5)
        setReviews(await listReviews(data.id))
      }
    }
  })

  // Now we can do conditional rendering AFTER all hooks are called
  if (isLoading) return <div className="max-w-6xl mx-auto px-4 py-10 text-gray-500">Loading…</div>
  
  if (isError || !data) {
    console.error('School detail error:', error)
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-red-600 font-semibold mb-2">Failed to load school.</div>
        <div className="text-sm text-gray-600">{error?.toString() || 'Unknown error'}</div>
        <Link to="/schools" className="text-blue-600 hover:underline mt-4 inline-block">← Back to schools</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <section className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{data?.name || 'School Details'}</h1>
            {data?.address && <div className="text-gray-600">{data.address}</div>}
            <div className="mt-1 text-sm flex gap-2">
              {data?.verified && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 border border-green-200 rounded">
                  {t('school.verified')}
                </span>
              )}
              {data?.featured && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded">
                  Featured
                </span>
              )}
            </div>
          </div>
          {data?.contactPhone && (
            <a href={`tel:${data.contactPhone}`} className="px-4 py-2 bg-blue-600 text-white rounded self-start md:self-auto">
              {t('school.contact')}
            </a>
          )}
        </div>
      </section>

      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-2">{t('school.announcements')}</h3>
        {announcements.length === 0 ? (
          <div className="text-gray-600">{t('school.noAnnouncements')}</div>
        ) : (
          <ul className="space-y-2">
            {announcements.map(a => (
              <li key={a.id} className="border rounded p-3">
                <div className="font-semibold">{a.title}</div>
                {a.content && <div className="text-gray-700 text-sm mt-1">{a.content}</div>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-2">{t('school.reviews')}</h3>
        {reviews.length === 0 ? (
          <div className="text-gray-600">{t('school.noReviews')}</div>
        ) : (
          <div className="space-y-2">
            {reviews.map(r => (
              <div key={r.id} className="border rounded p-3">
                <div className="flex items-center gap-2">
                  <div className="text-yellow-600">{'★'.repeat(r.rating)}</div>
                  {r.verified && <span className="text-xs px-2 py-0.5 bg-green-50 border border-green-200 text-green-700 rounded">{t('school.verified')}</span>}
                </div>
                {r.comment && <div className="text-gray-700 mt-1">{r.comment}</div>}
              </div>
            ))}
          </div>
        )}
        {parentId && (
          <div className="mt-3 border rounded p-3">
            <div className="font-semibold mb-2">{t('school.reviews')}</div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm">Rating</label>
              <select className="border rounded px-2 py-1" value={rating} onChange={e => setRating(Number(e.target.value))}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <textarea className="border rounded px-3 py-2 w-full" placeholder="Comment (optional)" value={comment} onChange={e => setComment(e.target.value)} />
            <button className="mt-2 px-4 py-2 bg-blue-600 text-white rounded" onClick={() => reviewMutation.mutate()} disabled={!parentId}>Submit</button>
          </div>
        )}
      </section>

      <section className="mb-6">
        {galleryUrls.length === 0 ? (
          <div className="h-48 bg-gray-200 rounded mb-3" />
        ) : null}
        {galleryUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            {galleryUrls.map((u) => (
              <img key={u} src={u} className="w-full h-24 object-cover rounded border" />
            ))}
          </div>
        )}
            <div className="border rounded p-3">
          <div className="font-semibold mb-2">{t('school.uploadMedia')}</div>
          <MediaUploader
            ownerId={data.id}
            ownerType="SCHOOL"
            onUploadComplete={async () => {
              const media = await schoolService.getPublicSchoolMedia(data.id, 0, 16)
              const urls = media.items
                ?.map((item) => item.url)
                .filter((url): url is string => Boolean(url)) ?? []
              setGalleryUrls(urls)
            }}
          />
        </div>
      </section>

      <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <h2 className="text-lg font-semibold mb-3">{t('school.about')}</h2>
          <p className="text-gray-700 whitespace-pre-line">{data.longDescription || data.shortDescription}</p>

          <h3 className="text-lg font-semibold mt-6 mb-3">{t('school.programs')}</h3>
          <div className="space-y-2 text-gray-700">
            <div className="border rounded p-3">Programs list coming soon…</div>
          </div>

          <h3 className="text-lg font-semibold mt-6 mb-3">{t('school.team')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="border rounded p-3">Team info coming soon…</div>
          </div>

          <h3 className="text-lg font-semibold mt-6 mb-3">{t('school.facilities')}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="border rounded p-3">Facilities coming soon…</div>
          </div>
        </div>
        <aside>
          <div className="border rounded p-4 sticky top-4">
            <div className="text-2xl font-semibold">{t('school.applyNow')}</div>
            <div className="text-gray-600 mb-3">Take the next step for your child.</div>
            <Link to="/applications/new" className="block text-center px-4 py-2 bg-blue-600 text-white rounded">{t('school.applyCta')}</Link>
          </div>
        </aside>
      </section>

      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Reviews</h3>
        <div className="text-gray-600">Reviews summary coming soon…</div>
      </section>
    </div>
  )
}



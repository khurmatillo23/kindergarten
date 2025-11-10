import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, X, Image as ImageIcon, Video, FileText, Clock, Upload, Globe } from 'lucide-react'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Skeleton } from '../components/ui/skeleton'
import { Badge } from '../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { mediaService, MediaFile } from '../api/media.service'
import { showSuccess, showError } from '../lib/toast'
import MediaUploader from '../components/MediaUploader'
import TourUploader from '../components/TourUploader'

// Mock school ID - in real app, this would come from user context
const DEMO_SCHOOL_ID = '550e8400-e29b-41d4-a716-446655440000'

export default function MediaManager() {
  const queryClient = useQueryClient()

  // Fetch all media for the school
  const { data: allMedia, isLoading } = useQuery({
    queryKey: ['school-media', DEMO_SCHOOL_ID],
    queryFn: () => mediaService.getSchoolMedia(DEMO_SCHOOL_ID),
  })

  // Separate approved and pending media
  const approvedMedia = allMedia?.filter(m => m.approved) || []
  const pendingMedia = allMedia?.filter(m => !m.approved) || []

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: (mediaId: string) => mediaService.approveMedia(mediaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-media', DEMO_SCHOOL_ID] })
      showSuccess('Media approved successfully')
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to approve media')
    },
  })

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: (mediaId: string) => mediaService.rejectMedia(mediaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-media', DEMO_SCHOOL_ID] })
      showSuccess('Media rejected and removed')
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to reject media')
    },
  })

  const handleApprove = (mediaId: string) => {
    if (confirm('Approve this media for public display?')) {
      approveMutation.mutate(mediaId)
    }
  }

  const handleReject = (mediaId: string) => {
    if (confirm('Reject and delete this media? This action cannot be undone.')) {
      rejectMutation.mutate(mediaId)
    }
  }

  return (
    <>
      <PageHead 
        title="Media Manager" 
        description="Manage and moderate school media uploads"
      />
      <AnimatedPage>
        <div className="space-y-6 p-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Media Manager</h1>
              <p className="text-muted-foreground mt-1">
                Review and approve media uploads from parents, or upload your own media
              </p>
            </div>
          </div>

          <Tabs defaultValue="media" className="space-y-4">
            <TabsList>
              <TabsTrigger value="media">Media</TabsTrigger>
              <TabsTrigger value="tour">360 Tour</TabsTrigger>
            </TabsList>

            <TabsContent value="media" className="space-y-6">
              {/* Upload Section for School Admin */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload School Media
                  </CardTitle>
                  <CardDescription>
                    Upload images, videos that will be immediately approved
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <MediaUploader
                    ownerId={DEMO_SCHOOL_ID}
                    ownerType="SCHOOL"
                    onUploadComplete={() => {
                      queryClient.invalidateQueries({ queryKey: ['school-media', DEMO_SCHOOL_ID] })
                      showSuccess('Media uploaded successfully!')
                    }}
                  />
                </CardContent>
              </Card>

          {/* Pending Media Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-orange-500" />
                    Pending Approval
                  </CardTitle>
                  <CardDescription>
                    {pendingMedia.length} media item{pendingMedia.length !== 1 ? 's' : ''} awaiting review
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map(i => (
                    <Skeleton key={i} className="h-48 w-full rounded-lg" />
                  ))}
                </div>
              ) : pendingMedia.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {pendingMedia.map((media) => (
                    <MediaCard
                      key={media.id}
                      media={media}
                      onApprove={() => handleApprove(media.id)}
                      onReject={() => handleReject(media.id)}
                      isPending
                      isApproving={approveMutation.isPending}
                      isRejecting={rejectMutation.isPending}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Upload className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending media to review</p>
                </div>
              )}
            </CardContent>
          </Card>

              {/* Approved Media Section */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-green-500" />
                        Approved Media
                      </CardTitle>
                      <CardDescription>
                        {approvedMedia.length} approved media item{approvedMedia.length !== 1 ? 's' : ''} visible on public profile
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} className="h-48 w-full rounded-lg" />
                      ))}
                    </div>
                  ) : approvedMedia.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {approvedMedia.map((media) => (
                        <MediaCard
                          key={media.id}
                          media={media}
                          isPending={false}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No approved media yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tour" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    360 Virtual Tour
                  </CardTitle>
                  <CardDescription>
                    Create an interactive 360-degree virtual tour with multiple nodes and hotspots
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TourUploader
                    schoolId={DEMO_SCHOOL_ID}
                    onComplete={() => {
                      queryClient.invalidateQueries({ queryKey: ['tour', DEMO_SCHOOL_ID] })
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </AnimatedPage>
    </>
  )
}

interface MediaCardProps {
  media: MediaFile
  isPending?: boolean
  onApprove?: () => void
  onReject?: () => void
  isApproving?: boolean
  isRejecting?: boolean
}

function MediaCard({ media, isPending, onApprove, onReject, isApproving, isRejecting }: MediaCardProps) {
  const getMediaIcon = () => {
    switch (media.type) {
      case 'IMAGE':
        return <ImageIcon className="h-5 w-5" />
      case 'VIDEO':
        return <Video className="h-5 w-5" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const imageUrl = media.thumbnailUrl || media.fileUrl

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-video bg-gray-100">
        {media.type === 'IMAGE' ? (
          <img
            src={imageUrl}
            alt={media.filename || 'Media'}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50" y="50" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
            }}
          />
        ) : media.type === 'VIDEO' ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <Video className="h-12 w-12 text-gray-400" />
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <FileText className="h-12 w-12 text-gray-400" />
          </div>
        )}
        {isPending && (
          <div className="absolute top-2 right-2">
            <Badge variant="destructive" className="bg-orange-500">
              Pending
            </Badge>
          </div>
        )}
        {media.approved && (
          <div className="absolute top-2 right-2">
            <Badge variant="default" className="bg-green-500">
              Approved
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          {getMediaIcon()}
          <span className="text-sm font-medium truncate">
            {media.filename || 'Untitled'}
          </span>
        </div>
        {media.uploadedAt && (
          <p className="text-xs text-muted-foreground">
            {new Date(media.uploadedAt).toLocaleDateString()}
          </p>
        )}
        {isPending && onApprove && onReject && (
          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              className="flex-1 bg-green-500 hover:bg-green-600"
              onClick={onApprove}
              disabled={isApproving || isRejecting}
            >
              <Check className="h-4 w-4 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="flex-1"
              onClick={onReject}
              disabled={isApproving || isRejecting}
            >
              <X className="h-4 w-4 mr-1" />
              Reject
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}


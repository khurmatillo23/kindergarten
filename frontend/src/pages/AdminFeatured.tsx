import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Star, School, Sparkles, Trash2, Calendar, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Badge } from '../components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { adminService, FeaturedPlacement } from '../api/admin.service'
import { schoolService } from '../api/school.service'
import { AsyncNameSelect } from '../components/NameSelect'
import toast from 'react-hot-toast'
import { Skeleton } from '../components/ui/skeleton'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function AdminFeatured() {
  const queryClient = useQueryClient()
  const [createDialog, setCreateDialog] = useState(false)
  const [selectedSchoolId, setSelectedSchoolId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [priority, setPriority] = useState(0)
  const [notes, setNotes] = useState('')
  const [showActive, setShowActive] = useState(true)

  // Fetch featured placements
  const { data: placements, isLoading } = useQuery({
    queryKey: ['admin-featured-placements', showActive],
    queryFn: () => adminService.listFeaturedPlacements(showActive),
  })

  // Get creator info
  const getCreatorInfo = () => {
    const userId = localStorage.getItem('demo_user_id') || '00000000-0000-0000-0000-000000000001'
    const userName = localStorage.getItem('demo_user_name') || 'Admin User'
    return { id: userId, name: userName }
  }

  // Create placement mutation
  const createMutation = useMutation({
    mutationFn: (data: {
      schoolId: string
      startDate: string
      endDate: string
      priority: number
      notes?: string
    }) => {
      const creator = getCreatorInfo()
      return adminService.createFeaturedPlacement(
        data.schoolId,
        data.startDate,
        data.endDate,
        data.priority,
        creator.id,
        creator.name,
        data.notes
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-featured-placements'] })
      toast.success('Featured placement created successfully!')
      setCreateDialog(false)
      resetForm()
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create featured placement')
    }
  })

  // Delete placement mutation
  const deleteMutation = useMutation({
    mutationFn: (placementId: string) => adminService.deleteFeaturedPlacement(placementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-featured-placements'] })
      toast.success('Featured placement deleted')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete placement')
    }
  })

  const resetForm = () => {
    setSelectedSchoolId('')
    setStartDate('')
    setEndDate('')
    setPriority(0)
    setNotes('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSchoolId || !startDate || !endDate) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate({
      schoolId: selectedSchoolId,
      startDate,
      endDate,
      priority,
      notes: notes || undefined
    })
  }

  const isActive = (placement: FeaturedPlacement) => {
    const today = new Date().toISOString().split('T')[0]
    return placement.startDate <= today && placement.endDate >= today
  }

  return (
    <>
      <PageHead title="Featured Schools Management" description="Manage sponsored and featured schools" />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Featured Schools Management</h2>
              <p className="text-muted-foreground mt-2">
                Manage sponsored and featured schools displayed on the homepage
              </p>
            </div>
            <Button onClick={() => setCreateDialog(true)}>
              <Sparkles className="mr-2 h-4 w-4" />
              Create Featured Placement
            </Button>
          </div>

          {/* Info Card */}
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Star className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">About Featured Schools</h3>
                  <p className="text-sm text-blue-700">
                    Featured schools appear prominently on the homepage with special badges and priority positioning. 
                    Featured placements can have date ranges and priority levels to control search ranking.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filter Toggle */}
          <div className="flex items-center gap-2">
            <Button
              variant={showActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowActive(true)}
            >
              Active Placements
            </Button>
            <Button
              variant={!showActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowActive(false)}
            >
              All Placements
            </Button>
          </div>

          {/* Placements List */}
          <Card>
            <CardHeader>
              <CardTitle>Featured Placements</CardTitle>
              <CardDescription>
                {placements?.length || 0} placement{placements?.length !== 1 ? 's' : ''} found
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-32 w-full" />
                  ))}
                </div>
              ) : !placements || placements.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <School className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No featured placements found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {placements.map((placement) => (
                    <div
                      key={placement.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h4 className="font-semibold text-lg">
                            School: {placement.schoolId.substring(0, 8)}...
                          </h4>
                          {isActive(placement) && (
                            <Badge variant="default">Active</Badge>
                          )}
                          {placement.priority && placement.priority > 0 && (
                            <Badge variant="secondary">
                              <TrendingUp className="mr-1 h-3 w-3" />
                              Priority: {placement.priority}
                            </Badge>
                          )}
                          {placement.sponsored && (
                            <Badge variant="outline">
                              <Star className="mr-1 h-3 w-3" />
                              Sponsored
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(placement.startDate).toLocaleDateString()} - {new Date(placement.endDate).toLocaleDateString()}
                            </span>
                          </div>
                          {placement.createdAt && (
                            <div className="flex items-center gap-1">
                              <span>Created: {new Date(placement.createdAt).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                        {placement.notes && (
                          <div className="text-sm text-muted-foreground">
                            Notes: {placement.notes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this placement?')) {
                              deleteMutation.mutate(placement.id)
                            }
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Create Dialog */}
          <Dialog open={createDialog} onOpenChange={setCreateDialog}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Featured Placement</DialogTitle>
                <DialogDescription>
                  Create a new featured placement for a school with date range and priority
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="school">School *</Label>
                  <AsyncNameSelect
                    fetchItems={async () => {
                      const schools = await schoolService.getPublicSchools({ page: 0, size: 100 })
                      return schools.items.map(s => ({ id: s.id, name: s.name }))
                    }}
                    value={selectedSchoolId}
                    onValueChange={setSelectedSchoolId}
                    placeholder="Select a school"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End Date *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Input
                    id="priority"
                    type="number"
                    min="0"
                    max="100"
                    value={priority}
                    onChange={(e) => setPriority(parseInt(e.target.value) || 0)}
                    placeholder="Higher number = higher priority (0-100)"
                  />
                  <p className="text-xs text-muted-foreground">
                    Priority affects search ranking. Higher priority schools appear first.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional notes about this placement..."
                    rows={3}
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || !selectedSchoolId || !startDate || !endDate}
                  >
                    {createMutation.isPending ? 'Creating...' : 'Create Placement'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </AnimatedPage>
    </>
  )
}

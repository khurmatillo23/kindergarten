import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, CheckCircle, XCircle, Building2, Calendar, Eye } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { Textarea } from '../components/ui/textarea'
import { Label } from '../components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { adminService, SchoolVerification } from '../api/admin.service'
import { schoolService } from '../api/school.service'
import toast from 'react-hot-toast'
import { Skeleton } from '../components/ui/skeleton'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function AdminVerification() {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedVerification, setSelectedVerification] = useState<SchoolVerification | null>(null)
  const [approveDialog, setApproveDialog] = useState(false)
  const [rejectDialog, setRejectDialog] = useState(false)
  const [reason, setReason] = useState('')
  const [viewDocsDialog, setViewDocsDialog] = useState(false)

  // Fetch verification queue
  const { data: verificationQueue, isLoading: queueLoading } = useQuery({
    queryKey: ['admin-verification-queue'],
    queryFn: () => adminService.getVerificationQueue(),
  })

  // Get reviewer info from localStorage or context
  const getReviewerInfo = () => {
    const userId = localStorage.getItem('demo_user_id') || '00000000-0000-0000-0000-000000000001'
    const userName = localStorage.getItem('demo_user_name') || 'Admin User'
    return { id: userId, name: userName }
  }

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: ({ verificationId, reason }: { verificationId: string; reason?: string }) => {
      const reviewer = getReviewerInfo()
      return adminService.approveVerification(verificationId, reviewer.id, reviewer.name, reason)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-verification-queue'] })
      toast.success('School verification approved successfully!')
      setApproveDialog(false)
      setSelectedVerification(null)
      setReason('')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to approve verification')
    }
  })

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: ({ verificationId, reason }: { verificationId: string; reason: string }) => {
      const reviewer = getReviewerInfo()
      return adminService.rejectVerification(verificationId, reviewer.id, reviewer.name, reason)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-verification-queue'] })
      toast.success('School verification rejected')
      setRejectDialog(false)
      setSelectedVerification(null)
      setReason('')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to reject verification')
    }
  })

  // Fetch school details for selected verification
  const { data: schoolDetails } = useQuery({
    queryKey: ['school-details', selectedVerification?.schoolId],
    queryFn: () => schoolService.getPublicSchoolDetails(selectedVerification!.schoolId),
    enabled: !!selectedVerification?.schoolId && viewDocsDialog
  })

  const filteredSchools = verificationQueue?.filter(school =>
    (school.schoolName || school.schoolId).toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" => {
    switch (status) {
      case 'APPROVED': return 'default'
      case 'REJECTED': return 'destructive'
      default: return 'secondary'
    }
  }

  const handleApprove = (verification: SchoolVerification) => {
    setSelectedVerification(verification)
    setApproveDialog(true)
  }

  const handleReject = (verification: SchoolVerification) => {
    setSelectedVerification(verification)
    setRejectDialog(true)
  }

  const handleViewDocs = (verification: SchoolVerification) => {
    setSelectedVerification(verification)
    setViewDocsDialog(true)
  }

  const handleApproveSubmit = () => {
    if (selectedVerification) {
      approveMutation.mutate({
        verificationId: selectedVerification.id,
        reason: reason || undefined
      })
    }
  }

  const handleRejectSubmit = () => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }
    if (selectedVerification) {
      rejectMutation.mutate({
        verificationId: selectedVerification.id,
        reason: reason
      })
    }
  }

  return (
    <>
      <PageHead title="School Verification Queue" description="Review and verify school registrations" />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight">School Verification</h2>
            <p className="text-muted-foreground mt-2">
              Review and verify school registrations to maintain platform quality
            </p>
          </div>

          {/* Search Card */}
          <Card>
            <CardHeader>
              <CardTitle>Search Schools</CardTitle>
              <CardDescription>
                Find schools by name or ID
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search schools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Schools List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Verification Queue</CardTitle>
                  <CardDescription>
                    {filteredSchools.length} {filteredSchools.length === 1 ? 'school' : 'schools'} found
                  </CardDescription>
                </div>
                <Badge variant="secondary">
                  {filteredSchools.filter(s => s.status === 'PENDING').length} pending
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {queueLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : filteredSchools.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No schools found in verification queue</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSchools.map((school) => (
                    <div
                      key={school.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h4 className="font-semibold text-lg">
                            {school.schoolName || `School ${school.schoolId.substring(0, 8)}`}
                          </h4>
                          <Badge variant={getStatusVariant(school.status)}>
                            {school.status}
                          </Badge>
                        </div>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            <span>ID: {school.schoolId.substring(0, 8)}...</span>
                          </div>
                          {school.submittedAt && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Submitted: {new Date(school.submittedAt).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                        {school.notes && (
                          <div className="text-sm text-muted-foreground">
                            Notes: {school.notes}
                          </div>
                        )}
                      </div>
                      
                      {school.status === 'PENDING' && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDocs(school)}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            View Docs
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleApprove(school)}
                            className="hover:scale-105 transition-transform"
                          >
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(school)}
                            className="hover:scale-105 transition-transform"
                          >
                            <XCircle className="mr-1 h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Approve Dialog */}
          <Dialog open={approveDialog} onOpenChange={setApproveDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Approve Verification</DialogTitle>
                <DialogDescription>
                  Approve school verification for {selectedVerification?.schoolName || selectedVerification?.schoolId}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="approve-reason">Reason (optional)</Label>
                  <Textarea
                    id="approve-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional notes about the approval..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setApproveDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleApproveSubmit}
                  disabled={approveMutation.isPending}
                >
                  {approveMutation.isPending ? 'Approving...' : 'Approve'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Reject Dialog */}
          <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reject Verification</DialogTitle>
                <DialogDescription>
                  Reject school verification for {selectedVerification?.schoolName || selectedVerification?.schoolId}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="reject-reason">Reason *</Label>
                  <Textarea
                    id="reject-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Please provide a reason for rejection..."
                    rows={4}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    A reason is required when rejecting a verification
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setRejectDialog(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleRejectSubmit}
                  disabled={rejectMutation.isPending || !reason.trim()}
                >
                  {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* View Documents Dialog */}
          <Dialog open={viewDocsDialog} onOpenChange={setViewDocsDialog}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>School Documents</DialogTitle>
                <DialogDescription>
                  View verification documents for {schoolDetails?.name || selectedVerification?.schoolId}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {schoolDetails ? (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">School Information</h4>
                      <div className="text-sm space-y-1">
                        <p><strong>Name:</strong> {schoolDetails.name}</p>
                        <p><strong>Type:</strong> {schoolDetails.type}</p>
                        <p><strong>Location:</strong> {schoolDetails.city}, {schoolDetails.district}</p>
                        {schoolDetails.address && (
                          <p><strong>Address:</strong> {schoolDetails.address}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Documents</h4>
                      <p className="text-sm text-muted-foreground">
                        Document viewing functionality would be integrated here (e.g., links to media service)
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <Skeleton className="h-32 w-full" />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={() => setViewDocsDialog(false)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </AnimatedPage>
    </>
  )
}

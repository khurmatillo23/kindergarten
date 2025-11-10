import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService, ReportLog } from '../api/admin.service'
import { mediaService } from '../api/media.service'
import { AlertTriangle, CheckCircle2, XCircle, Eye, Ban, AlertCircle, Shield, X } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Skeleton } from '../components/ui/skeleton'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import toast from 'react-hot-toast'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function AdminModeration() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [selectedReport, setSelectedReport] = useState<ReportLog | null>(null)
  const [resolveDialog, setResolveDialog] = useState(false)
  const [previewDialog, setPreviewDialog] = useState(false)
  const [action, setAction] = useState<'REMOVE' | 'BAN' | 'WARN' | 'DISMISS' | 'NO_ACTION'>('REMOVE')
  const [notes, setNotes] = useState('')

  const { data: reports, isLoading } = useQuery({
    queryKey: ['admin-reports', statusFilter],
    queryFn: () => adminService.listReports(statusFilter || undefined),
  })

  // Get reviewer info
  const getReviewerInfo = () => {
    const userId = localStorage.getItem('demo_user_id') || '00000000-0000-0000-0000-000000000001'
    const userName = localStorage.getItem('demo_user_name') || 'Admin User'
    return { id: userId, name: userName }
  }

  // Resolve mutation
  const resolveMutation = useMutation({
    mutationFn: ({ reportId, action, notes }: { reportId: string; action: string; notes?: string }) => {
      const reviewer = getReviewerInfo()
      return adminService.resolveReport(reportId, reviewer.id, reviewer.name, action, notes)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
      toast.success('Report resolved successfully')
      setResolveDialog(false)
      setSelectedReport(null)
      setNotes('')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to resolve report')
    }
  })

  // Dismiss mutation
  const dismissMutation = useMutation({
    mutationFn: ({ reportId, notes }: { reportId: string; notes?: string }) => {
      const reviewer = getReviewerInfo()
      return adminService.dismissReport(reportId, reviewer.id, reviewer.name, notes)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
      toast.success('Report dismissed')
      setResolveDialog(false)
      setSelectedReport(null)
      setNotes('')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to dismiss report')
    }
  })

  // Fetch preview content
  const { data: previewContent } = useQuery({
    queryKey: ['report-preview', selectedReport?.targetId, selectedReport?.targetType],
    queryFn: async () => {
      if (!selectedReport) return null
      // Based on target type, fetch preview
      if (selectedReport.targetType === 'PHOTO' || selectedReport.targetType === 'MEDIA') {
        try {
          // Fallback to fetching school media by the associated id (service currently exposes list endpoints)
          const mediaItems = await mediaService.getSchoolMedia(selectedReport.targetId)
          return mediaItems?.[0] ?? null
        } catch {
          return null
        }
      }
      return null
    },
    enabled: !!selectedReport && previewDialog
  })

  const handleResolve = (report: ReportLog) => {
    setSelectedReport(report)
    setResolveDialog(true)
  }

  const handleDismiss = (report: ReportLog) => {
    setSelectedReport(report)
    setAction('DISMISS')
    setResolveDialog(true)
  }

  const handlePreview = (report: ReportLog) => {
    setSelectedReport(report)
    setPreviewDialog(true)
  }

  const handleResolveSubmit = () => {
    if (!selectedReport) return
    if (action === 'DISMISS') {
      dismissMutation.mutate({ reportId: selectedReport.id, notes: notes || undefined })
    } else {
      resolveMutation.mutate({ reportId: selectedReport.id, action, notes: notes || undefined })
    }
  }

  const getActionColor = (action?: string) => {
    switch (action) {
      case 'REMOVE': return 'destructive'
      case 'BAN': return 'destructive'
      case 'WARN': return 'default'
      case 'DISMISS': return 'secondary'
      default: return 'secondary'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'secondary'
      case 'RESOLVED': return 'default'
      case 'DISMISSED': return 'outline'
      default: return 'secondary'
    }
  }

  const openReports = reports?.filter(r => r.status === 'OPEN') || []
  const resolvedReports = reports?.filter(r => r.status === 'RESOLVED') || []

  return (
    <>
      <PageHead title="Moderation Dashboard" description="Review and moderate reported content" />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Content Moderation</h2>
            <p className="text-muted-foreground mt-2">
              Review and take action on reported content (photos, reviews, posts)
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Reports
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{reports?.length || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Review
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">{openReports.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Resolved
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{resolvedReports.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Filter */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Label>Filter by Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Reports" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Reports</SelectItem>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="DISMISSED">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Reports List */}
          <Card>
            <CardHeader>
              <CardTitle>Reported Content</CardTitle>
              <CardDescription>
                Review reported items and take appropriate action
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : !reports || reports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
                  <p className="text-muted-foreground">No reports found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="p-2 bg-muted rounded-lg">
                            {report.targetType === 'PHOTO' || report.targetType === 'MEDIA' ? (
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            ) : report.targetType === 'REVIEW' ? (
                              <AlertCircle className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <Shield className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{report.targetType}</span>
                              <Badge variant={getStatusColor(report.status)}>
                                {report.status}
                              </Badge>
                              {report.actionTaken && (
                                <Badge variant={getActionColor(report.actionTaken)}>
                                  {report.actionTaken}
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mt-1">
                              <span>ID: {report.targetId.substring(0, 8)}...</span>
                              <span>•</span>
                              <span>Reported: {new Date(report.createdAt).toLocaleDateString()}</span>
                            </div>
                            {report.reason && (
                              <div className="text-sm text-muted-foreground mt-1">
                                Reason: {report.reason}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {report.status === 'OPEN' && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePreview(report)}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            Preview
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleResolve(report)}
                          >
                            <CheckCircle2 className="mr-1 h-4 w-4" />
                            Resolve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDismiss(report)}
                          >
                            <XCircle className="mr-1 h-4 w-4" />
                            Dismiss
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resolve/Dismiss Dialog */}
          <Dialog open={resolveDialog} onOpenChange={setResolveDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {action === 'DISMISS' ? 'Dismiss Report' : 'Resolve Report'}
                </DialogTitle>
                <DialogDescription>
                  {selectedReport?.targetType}: {selectedReport?.targetId.substring(0, 8)}...
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {action !== 'DISMISS' && (
                  <div className="space-y-2">
                    <Label htmlFor="action">Action</Label>
                    <Select value={action} onValueChange={(v: any) => setAction(v)}>
                      <SelectTrigger id="action">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="REMOVE">
                          <div className="flex items-center gap-2">
                            <X className="h-4 w-4" />
                            Remove Content
                          </div>
                        </SelectItem>
                        <SelectItem value="BAN">
                          <div className="flex items-center gap-2">
                            <Ban className="h-4 w-4" />
                            Ban User
                          </div>
                        </SelectItem>
                        <SelectItem value="WARN">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" />
                            Warn User
                          </div>
                        </SelectItem>
                        <SelectItem value="NO_ACTION">
                          No Action
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add resolution notes..."
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setResolveDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleResolveSubmit}
                  disabled={resolveMutation.isPending || dismissMutation.isPending}
                  variant={action === 'DISMISS' ? 'outline' : 'default'}
                >
                  {resolveMutation.isPending || dismissMutation.isPending
                    ? 'Processing...'
                    : action === 'DISMISS'
                    ? 'Dismiss'
                    : 'Resolve'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Preview Dialog */}
          <Dialog open={previewDialog} onOpenChange={setPreviewDialog}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Preview Content</DialogTitle>
                <DialogDescription>
                  {selectedReport?.targetType}: {selectedReport?.targetId.substring(0, 8)}...
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {previewContent ? (
                  <div className="space-y-4">
                    {previewContent.fileUrl && (
                      <div>
                        <img
                          src={previewContent.fileUrl}
                          alt="Preview"
                          className="max-w-full h-auto rounded-lg border"
                          onError={(e) => {
                            e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Preview+Not+Available'
                          }}
                        />
                      </div>
                    )}
                    <div className="text-sm text-muted-foreground">
                      <p><strong>Report Reason:</strong> {selectedReport?.reason}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <Skeleton className="h-64 w-full" />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={() => setPreviewDialog(false)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </AnimatedPage>
    </>
  )
}



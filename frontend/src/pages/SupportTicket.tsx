import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supportService } from '../api/support.service'
import { FileText, MessageSquare } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Skeleton } from '../components/ui/skeleton'
import toast from 'react-hot-toast'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function SupportTicket() {
  const queryClient = useQueryClient()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('MEDIUM')

  const userId = localStorage.getItem('demo_user_id') || '00000000-0000-0000-0000-000000000001'
  const userName = localStorage.getItem('demo_user_name') || 'User'
  const userRole = localStorage.getItem('demo_user_role') || 'PARENT'

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['support-tickets', userId],
    queryFn: () => supportService.myTickets(userId),
  })

  const createMutation = useMutation({
    mutationFn: (data: {
      userId: string
      userName: string
      userRole: string
      subject: string
      description: string
      category: string
      priority: string
    }) => supportService.createTicket(
      data.userId,
      data.userName,
      data.userRole,
      data.subject,
      data.description,
      data.category,
      data.priority
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] })
      toast.success('Support ticket created successfully!')
      setShowCreateForm(false)
      setSubject('')
      setDescription('')
      setCategory('')
      setPriority('MEDIUM')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create ticket')
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject || !description || !category) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate({
      userId,
      userName,
      userRole,
      subject,
      description,
      category,
      priority
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'secondary'
      case 'IN_PROGRESS': return 'default'
      case 'RESOLVED': return 'default'
      case 'CLOSED': return 'outline'
      default: return 'secondary'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'destructive'
      case 'HIGH': return 'default'
      case 'MEDIUM': return 'secondary'
      case 'LOW': return 'outline'
      default: return 'secondary'
    }
  }

  return (
    <>
      <PageHead title="Support Tickets" description="Create and manage support tickets" />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Support Tickets</h2>
              <p className="text-muted-foreground mt-2">
                Get help with your account, billing, or technical issues
              </p>
            </div>
            <Button onClick={() => setShowCreateForm(true)}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Create Ticket
            </Button>
          </div>

          {/* Create Form */}
          {showCreateForm && (
            <Card>
              <CardHeader>
                <CardTitle>Create Support Ticket</CardTitle>
                <CardDescription>
                  Describe your issue and we'll get back to you as soon as possible
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief description of your issue"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select value={category} onValueChange={setCategory} required>
                        <SelectTrigger id="category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TECHNICAL">Technical</SelectItem>
                          <SelectItem value="BILLING">Billing</SelectItem>
                          <SelectItem value="ACCOUNT">Account</SelectItem>
                          <SelectItem value="GENERAL">General</SelectItem>
                          <SelectItem value="FEATURE_REQUEST">Feature Request</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={priority} onValueChange={setPriority}>
                        <SelectTrigger id="priority">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="LOW">Low</SelectItem>
                          <SelectItem value="MEDIUM">Medium</SelectItem>
                          <SelectItem value="HIGH">High</SelectItem>
                          <SelectItem value="URGENT">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Provide detailed information about your issue..."
                      rows={6}
                      required
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending || !subject || !description || !category}
                    >
                      {createMutation.isPending ? 'Creating...' : 'Create Ticket'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Tickets List */}
          <Card>
            <CardHeader>
              <CardTitle>My Tickets</CardTitle>
              <CardDescription>
                View the status of your support tickets
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : !tickets || tickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No support tickets yet</p>
                  <Button
                    className="mt-4"
                    onClick={() => setShowCreateForm(true)}
                  >
                    Create Your First Ticket
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="p-2 bg-muted rounded-lg">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{ticket.subject}</span>
                              <Badge variant={getStatusColor(ticket.status)}>
                                {ticket.status}
                              </Badge>
                              <Badge variant={getPriorityColor(ticket.priority)}>
                                {ticket.priority}
                              </Badge>
                              <Badge variant="outline">
                                {ticket.category}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mt-1">
                              <span>Created: {new Date(ticket.createdAt).toLocaleDateString()}</span>
                              {ticket.assignedToName && (
                                <>
                                  <span>•</span>
                                  <span>Assigned to: {ticket.assignedToName}</span>
                                </>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {ticket.description}
                            </div>
                            {ticket.resolutionNotes && (
                              <div className="text-sm bg-green-50 border border-green-200 rounded p-2 mt-2">
                                <strong>Resolution:</strong> {ticket.resolutionNotes}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </AnimatedPage>
    </>
  )
}



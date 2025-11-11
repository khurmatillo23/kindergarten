import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, Upload, X, FileText, Users, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { messagingService, CreateAnnouncementRequest } from '../api/messaging.service'
import { schoolAdminService } from '../api/schoolAdmin.service'
import { mediaService } from '../api/media.service'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { showSuccess, showError } from '../lib/toast'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

// Mock school ID - in real app, get from auth context
const DEMO_SCHOOL_ID = '550e8400-e29b-41d4-a716-446655440000'

export default function AnnouncementComposer() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [targetType, setTargetType] = useState<'ALL_PARENTS' | 'GROUP'>('ALL_PARENTS')
  const [selectedGroupId, setSelectedGroupId] = useState<string>('')
  const [selectedGroupName, setSelectedGroupName] = useState<string>('')
  const [attachments, setAttachments] = useState<string[]>([])

  const { data: groups, isLoading: groupsLoading } = useQuery({
    queryKey: ['school-groups', DEMO_SCHOOL_ID],
    queryFn: () => schoolAdminService.listGroups(DEMO_SCHOOL_ID)
  })

  const createMutation = useMutation({
    mutationFn: (request: CreateAnnouncementRequest) =>
      messagingService.createAnnouncement(DEMO_SCHOOL_ID, request),
    onSuccess: () => {
      showSuccess('Announcement published successfully!')
      setTitle('')
      setContent('')
      setTargetType('ALL_PARENTS')
      setSelectedGroupId('')
      setSelectedGroupName('')
      setAttachments([])
      queryClient.invalidateQueries({ queryKey: ['announcements', DEMO_SCHOOL_ID] })
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to publish announcement')
    }
  })

  const handleFileUpload = async (file: File) => {
    try {
      const media = await mediaService.uploadFile(DEMO_SCHOOL_ID, 'SCHOOL', file)
      setAttachments([...attachments, media.id])
      showSuccess('Attachment uploaded')
    } catch (error: any) {
      showError(error.message || 'Failed to upload attachment')
    }
  }

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) {
      showError('Please fill in title and content')
      return
    }

    if (targetType === 'GROUP' && !selectedGroupId) {
      showError('Please select a group')
      return
    }

    const request: CreateAnnouncementRequest = {
      senderId: user?.id || '',
      senderName: user?.name || 'School Admin',
      title,
      content,
      targetType,
      targetGroupId: targetType === 'GROUP' ? selectedGroupId : undefined,
      targetGroupName: targetType === 'GROUP' ? selectedGroupName : undefined,
      attachments: attachments.length > 0 ? JSON.stringify(attachments) : undefined
    }

    createMutation.mutate(request)
  }

  return (
    <>
      <PageHead title="Send Announcement" description="Broadcast announcement to parents or groups" />
      <AnimatedPage>
        <div className="max-w-4xl mx-auto p-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>New Announcement</CardTitle>
              <CardDescription>Send an announcement to parents or specific groups</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Announcement title"
                />
              </div>

              <div>
                <Label>Content</Label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Announcement content..."
                  rows={8}
                />
              </div>

              <div>
                <Label>Target Audience</Label>
                <Select value={targetType} onValueChange={(v: any) => {
                  setTargetType(v)
                  if (v !== 'GROUP') {
                    setSelectedGroupId('')
                    setSelectedGroupName('')
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL_PARENTS">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        All Parents
                      </div>
                    </SelectItem>
                    <SelectItem value="GROUP">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Specific Group
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {targetType === 'GROUP' && (
                <div>
                  <Label>Select Group</Label>
                  {groupsLoading ? (
                    <div className="text-sm text-gray-500">Loading groups...</div>
                  ) : (
                    <Select
                      value={selectedGroupId}
                      onValueChange={(id) => {
                        setSelectedGroupId(id)
                        const group = groups?.find(g => g.id === id)
                        setSelectedGroupName(group?.name || '')
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a group" />
                      </SelectTrigger>
                      <SelectContent>
                        {groups?.map((group) => (
                          <SelectItem key={group.id} value={group.id}>
                            {group.name || `Group ${group.id.substring(0, 8)}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}

              <div>
                <Label>Attachments</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {attachments.map((_, idx) => (
                    <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      Attachment {idx + 1}
                      <button
                        onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleFileUpload(file)
                      }}
                    />
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="h-4 w-4 mr-1" />
                        Add Attachment
                      </span>
                    </Button>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={createMutation.isPending}
                >
                  <Send className="h-4 w-4 mr-2" />
                  {createMutation.isPending ? 'Publishing...' : 'Publish Announcement'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </AnimatedPage>
    </>
  )
}


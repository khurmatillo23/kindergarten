import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { messagingService } from '../api/messaging.service'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Textarea } from '../components/ui/textarea'
import { Skeleton } from '../components/ui/skeleton'
import { Send, MessageSquare, Users, User, Paperclip, X } from 'lucide-react'
import { showSuccess, showError } from '../lib/toast'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'
import { mediaService } from '../api/media.service'
import { Badge } from '../components/ui/badge'

// Mock school ID
const DEMO_SCHOOL_ID = '550e8400-e29b-41d4-a716-446655440000'

export default function ParentInbox() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messageContent, setMessageContent] = useState('')
  const [attachments, setAttachments] = useState<string[]>([])

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['inbox', DEMO_SCHOOL_ID, user?.id],
    queryFn: () => messagingService.getInbox(DEMO_SCHOOL_ID, user?.id || ''),
    enabled: !!user?.id
  })

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['conversation', DEMO_SCHOOL_ID, user?.id, selectedConversation],
    queryFn: () => {
      if (!selectedConversation) return []
      return messagingService.getConversation(DEMO_SCHOOL_ID, user?.id || '', selectedConversation)
    },
    enabled: !!selectedConversation && !!user?.id
  })

  const sendMutation = useMutation({
    mutationFn: (content: string) => messagingService.sendMessage({
      schoolId: DEMO_SCHOOL_ID,
      senderId: user?.id || '',
      senderName: user?.name || 'User',
      receiverId: selectedConversation || undefined,
      receiverName: conversations?.find(c => 
        (c.otherUserId === selectedConversation) || (c.groupId === selectedConversation)
      )?.otherUserName || 'User',
      content,
      attachments: attachments.length > 0 ? JSON.stringify(attachments) : undefined
    }),
    onSuccess: () => {
      setMessageContent('')
      setAttachments([])
      queryClient.invalidateQueries({ queryKey: ['conversation', DEMO_SCHOOL_ID, user?.id, selectedConversation] })
      queryClient.invalidateQueries({ queryKey: ['inbox', DEMO_SCHOOL_ID, user?.id] })
      showSuccess('Message sent')
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to send message')
    }
  })

  const handleSend = () => {
    if (!messageContent.trim()) {
      showError('Please enter a message')
      return
    }
    sendMutation.mutate(messageContent)
  }

  const handleFileUpload = async (file: File) => {
    try {
      const media = await mediaService.uploadFile(user?.id || '', 'CHILD', file)
      setAttachments([...attachments, media.id])
      showSuccess('Attachment added')
    } catch (error: any) {
      showError(error.message || 'Failed to upload attachment')
    }
  }

  const selectedConv = conversations?.find(c => 
    (c.otherUserId === selectedConversation) || (c.groupId === selectedConversation)
  )

  return (
    <>
      <PageHead title="Inbox" description="Messages and conversations" />
      <AnimatedPage>
        <div className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Conversation List */}
            <Card className="lg:col-span-1">
              <CardContent className="p-0 h-full flex flex-col">
                <div className="p-4 border-b">
                  <h2 className="text-lg font-semibold">Conversations</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {isLoading ? (
                    <div className="space-y-2 p-4">
                      {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : conversations && conversations.length > 0 ? (
                    <div className="divide-y">
                      {conversations.map((conv) => (
                        <button
                          key={conv.otherUserId || conv.groupId}
                          onClick={() => setSelectedConversation(conv.otherUserId || conv.groupId || null)}
                          className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                            (conv.otherUserId === selectedConversation || conv.groupId === selectedConversation)
                              ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              {conv.isGroup ? (
                                <Users className="h-5 w-5 text-gray-400 flex-shrink-0" />
                              ) : (
                                <User className="h-5 w-5 text-gray-400 flex-shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="font-medium truncate">
                                  {conv.otherUserName || conv.groupName || 'Unknown'}
                                </div>
                                <div className="text-sm text-gray-500 truncate">{conv.lastMessage}</div>
                              </div>
                            </div>
                            {conv.unreadCount > 0 && (
                              <Badge variant="destructive" className="ml-2">
                                {conv.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      No conversations yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Message Thread */}
            <Card className="lg:col-span-2">
              <CardContent className="p-0 h-full flex flex-col">
                {selectedConversation ? (
                  <>
                    <div className="p-4 border-b">
                      <h2 className="text-lg font-semibold">
                        {selectedConv?.otherUserName || selectedConv?.groupName || 'Conversation'}
                      </h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {messagesLoading ? (
                        <div className="space-y-2">
                          {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-16 w-full" />
                          ))}
                        </div>
                      ) : messages && messages.length > 0 ? (
                        messages.map((msg) => {
                          const isOwn = msg.senderId === user?.id
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[70%] rounded-lg p-3 ${
                                  isOwn
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-900'
                                }`}
                              >
                                <div className="text-xs opacity-70 mb-1">
                                  {msg.senderName} • {new Date(msg.createdAt).toLocaleTimeString()}
                                </div>
                                <div>{msg.content}</div>
                                {msg.attachments && (
                                  <div className="mt-2 text-xs opacity-70">
                                    <Paperclip className="h-3 w-3 inline mr-1" />
                                    {JSON.parse(msg.attachments).length} attachment(s)
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })
                      ) : (
                        <div className="text-center text-gray-500 py-8">
                          No messages yet. Start the conversation!
                        </div>
                      )}
                    </div>
                    <div className="p-4 border-t space-y-2">
                      {attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                  {attachments.map((_, idx) => (
                            <Badge key={idx} variant="secondary">
                              Attachment {idx + 1}
                              <button
                                onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                                className="ml-1"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Textarea
                          value={messageContent}
                          onChange={(e) => setMessageContent(e.target.value)}
                          placeholder="Type a message..."
                          rows={2}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault()
                              handleSend()
                            }
                          }}
                        />
                        <div className="flex flex-col gap-2">
                          <label className="cursor-pointer">
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) handleFileUpload(file)
                              }}
                            />
                            <Button type="button" variant="outline" size="icon" asChild>
                              <span>
                                <Paperclip className="h-4 w-4" />
                              </span>
                            </Button>
                          </label>
                          <Button
                            onClick={handleSend}
                            disabled={sendMutation.isPending || !messageContent.trim()}
                            size="icon"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Select a conversation to start messaging</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </AnimatedPage>
    </>
  )
}


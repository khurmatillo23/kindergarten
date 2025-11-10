import { BaseService, ApiResponse } from './base.service'

export interface Message {
  id: string
  schoolId: string
  senderId: string
  senderRole: string
  senderName: string
  receiverId?: string
  receiverName?: string
  parentId?: string
  groupId?: string
  groupName?: string
  content: string
  attachments?: string
  readAt?: string
  createdAt: string
}

export interface Announcement {
  id: string
  schoolId: string
  senderId?: string
  senderName?: string
  title: string
  content: string
  targetType?: string
  targetGroupId?: string
  targetGroupName?: string
  attachments?: string
  publishedAt: string
}

export interface ConversationSummary {
  otherUserId?: string
  otherUserName?: string
  otherUserRole?: string
  lastMessage: string
  unreadCount: number
  lastMessageTime: string
  isGroup?: boolean
  groupId?: string
  groupName?: string
}

export interface SendMessageRequest {
  schoolId: string
  senderId: string
  senderRole?: string
  senderName?: string
  receiverId?: string
  receiverName?: string
  content: string
  attachments?: string
}

export interface CreateAnnouncementRequest {
  senderId: string
  senderName?: string
  title: string
  content: string
  targetType?: string
  targetGroupId?: string
  targetGroupName?: string
  attachments?: string
}

class MessagingService extends BaseService {
  async sendMessage(request: SendMessageRequest): Promise<string> {
    return this.handleRequest(
      this.api.post<ApiResponse<string>>('/messages', request),
      'Message sent successfully'
    )
  }

  async getConversation(schoolId: string, userId1: string, userId2: string): Promise<Message[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Message[]>>('/messages/conversation', {
        params: { schoolId, userId1, userId2 }
      })
    )
  }

  async getInbox(schoolId: string, userId: string): Promise<ConversationSummary[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<ConversationSummary[]>>(`/schools/${schoolId}/inbox`, {
        params: { userId }
      })
    )
  }

  async markAsRead(messageId: string, userId: string): Promise<void> {
    return this.handleRequest(
      this.api.put<ApiResponse<void>>(`/messages/${messageId}/read`, null, {
        params: { userId }
      })
    )
  }

  async createAnnouncement(schoolId: string, request: CreateAnnouncementRequest): Promise<string> {
    return this.handleRequest(
      this.api.post<ApiResponse<string>>(`/schools/${schoolId}/announcements`, request),
      'Announcement published successfully'
    )
  }

  async listAnnouncements(schoolId: string): Promise<Announcement[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Announcement[]>>(`/schools/${schoolId}/announcements`)
    )
  }
}

export const messagingService = new MessagingService()


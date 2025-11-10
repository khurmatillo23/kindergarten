import { api } from '../lib/api'

export interface SupportTicket {
  id: string
  userId: string
  userName?: string
  userRole: string
  subject: string
  description: string
  category: 'TECHNICAL' | 'BILLING' | 'ACCOUNT' | 'GENERAL' | 'FEATURE_REQUEST'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  assignedTo?: string
  assignedToName?: string
  resolutionNotes?: string
  createdAt: string
  updatedAt?: string
  resolvedAt?: string
}

class SupportService {
  private baseUrl = '/support'

  async createTicket(
    userId: string,
    userName: string,
    userRole: string,
    subject: string,
    description: string,
    category: string,
    priority: string
  ): Promise<string> {
    const res = await api.post(`${this.baseUrl}/tickets`, {
      userId,
      userName,
      userRole,
      subject,
      description,
      category,
      priority
    })
    return res.data.data
  }

  async listTickets(status?: string): Promise<SupportTicket[]> {
    const params = status ? { status } : {}
    const res = await api.get(`${this.baseUrl}/tickets`, { params })
    return res.data.data
  }

  async myTickets(userId: string): Promise<SupportTicket[]> {
    const res = await api.get(`${this.baseUrl}/tickets/my`, { params: { userId } })
    return res.data.data
  }

  async assignTicket(ticketId: string, adminId: string, adminName: string): Promise<void> {
    await api.post(`${this.baseUrl}/tickets/${ticketId}/assign`, {
      adminId,
      adminName
    })
  }

  async resolveTicket(ticketId: string, adminId: string, adminName: string, notes?: string): Promise<void> {
    await api.post(`${this.baseUrl}/tickets/${ticketId}/resolve`, {
      adminId,
      adminName,
      notes
    })
  }
}

export const supportService = new SupportService()



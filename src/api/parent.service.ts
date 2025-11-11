import { BaseService, ApiResponse } from './base.service'

export interface ParentProfileDto {
  id: string
  userId: string
  fullName?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  region?: string
}

export interface BookingDto {
  id: string
  parentId: string
  schoolId: string
  date: string
  time: string
  status: string
}

export interface InvoiceDto {
  id: string
  parentId: string
  schoolId: string
  amount: number
  currency?: string
  dueDate?: string
  paidAt?: string | null
  status: string
  payment_url?: string
  createdAt?: string
}

export interface NotificationDto {
  id: string
  parentId: string
  type?: string
  message?: string
  isRead: boolean
  createdAt: string
}

class ParentService extends BaseService {
  getProfile() {
    return this.handleRequest<ParentProfileDto>(this.api.get<ApiResponse<ParentProfileDto>>('/api/parent/profile'))
  }
  updateProfile(body: Partial<ParentProfileDto>) {
    return this.handleRequest<ParentProfileDto>(this.api.put<ApiResponse<ParentProfileDto>>('/api/parent/profile', body), 'Profile updated')
  }

  listChildren() {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>('/api/parent/children'))
  }
  addChild(body: { name: string; birthdate: string; gender?: string }) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>('/api/parent/children', body), 'Child added')
  }
  getChild(id: string) {
    return this.handleRequest<any>(this.api.get<ApiResponse<any>>(`/api/parent/children/${id}`))
  }
  getTimeline(childId: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/api/parent/children/${childId}/timeline`))
  }

  listApplications() {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>('/api/parent/applications'))
  }

  listBookings() {
    return this.handleRequest<BookingDto[]>(this.api.get<ApiResponse<BookingDto[]>>('/api/parent/bookings'))
  }
  createBooking(body: { schoolId: string; date: string; time: string }) {
    return this.handleRequest<BookingDto>(this.api.post<ApiResponse<BookingDto>>('/api/parent/bookings', body), 'Booking created')
  }

  listInvoices() {
    return this.handleRequest<InvoiceDto[]>(this.api.get<ApiResponse<InvoiceDto[]>>('/api/parent/invoices'))
  }

  getInvoice(invoiceId: string) {
    return this.handleRequest<InvoiceDto>(this.api.get<ApiResponse<InvoiceDto>>(`/api/payments/${invoiceId}`))
  }

  listNotifications() {
    return this.handleRequest<NotificationDto[]>(this.api.get<ApiResponse<NotificationDto[]>>('/api/parent/notifications'))
  }
  markNotificationsRead(ids: string[]) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>('/api/parent/notifications/read', ids), 'Notifications updated')
  }

  listMessages(params: { school_id: string }) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>('/api/parent/messages', { params }))
  }
  sendMessage(body: { school_id: string; text: string }) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>('/api/parent/messages', body), 'Message sent')
  }
}

export const parentService = new ParentService()



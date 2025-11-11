import { api } from '../lib/api'

export interface SchoolVerification {
  id: string
  schoolId: string
  schoolName?: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  reviewedBy?: string
  verifiedAt?: string
  notes?: string
  submittedAt?: string
}

export interface FeaturedPlacement {
  id: string
  schoolId: string
  startDate: string
  endDate: string
  priority?: number
  sponsored?: boolean
  createdBy?: string
  createdAt?: string
  notes?: string
}

export interface AuditLog {
  id: string
  action: string
  entityType?: string
  entityId?: string
  performedBy: string
  performedByName?: string
  details?: string
  createdAt: string
}

export interface ReportLog {
  id: string
  reporterId: string
  targetType: string
  targetId: string
  reason?: string
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED'
  resolvedBy?: string
  resolvedByName?: string
  actionTaken?: 'REMOVE' | 'BAN' | 'WARN' | 'DISMISS' | 'NO_ACTION'
  resolutionNotes?: string
  createdAt: string
  resolvedAt?: string
}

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

class AdminService {
  private baseUrl = '/admin'

  async getVerificationQueue(): Promise<SchoolVerification[]> {
    const res = await api.get(`${this.baseUrl}/verification/queue`)
    return res.data.data
  }

  async approveVerification(verificationId: string, reviewerId: string, reviewerName: string, reason?: string): Promise<void> {
    await api.put(`${this.baseUrl}/verification/${verificationId}/approve`, {
      reviewerId,
      reviewerName,
      reason
    })
  }

  async rejectVerification(verificationId: string, reviewerId: string, reviewerName: string, reason: string): Promise<void> {
    await api.put(`${this.baseUrl}/verification/${verificationId}/reject`, {
      reviewerId,
      reviewerName,
      reason
    })
  }

  async createFeaturedPlacement(
    schoolId: string,
    startDate: string,
    endDate: string,
    priority: number,
    createdBy: string,
    createdByName: string,
    notes?: string
  ): Promise<string> {
    const res = await api.post(`${this.baseUrl}/featured/${schoolId}`, {
      schoolId,
      startDate,
      endDate,
      priority,
      createdBy,
      createdByName,
      notes
    })
    return res.data.data
  }

  async listFeaturedPlacements(active?: boolean): Promise<FeaturedPlacement[]> {
    const params = active !== undefined ? { active } : {}
    const res = await api.get(`${this.baseUrl}/featured`, { params })
    return res.data.data
  }

  async deleteFeaturedPlacement(placementId: string): Promise<void> {
    await api.delete(`${this.baseUrl}/featured/${placementId}`)
  }

  async listCommissions(): Promise<any[]> {
    const res = await api.get(`${this.baseUrl}/commissions`)
    return res.data.data
  }

  async getAuditLogs(action?: string, entityId?: string): Promise<AuditLog[]> {
    const params: any = {}
    if (action) params.action = action
    if (entityId) params.entityId = entityId
    const res = await api.get(`${this.baseUrl}/audit-logs`, { params })
    return res.data.data
  }

  async getAnalytics(): Promise<any> {
    const res = await api.get(`${this.baseUrl}/analytics`)
    return res.data.data
  }

  async listExportJobs(status?: string): Promise<any[]> {
    const params = status ? { status } : {}
    const res = await api.get(`${this.baseUrl}/reports/export`, { params })
    return res.data.data
  }

  async listReports(status?: string): Promise<ReportLog[]> {
    const params = status ? { status } : {}
    const res = await api.get(`${this.baseUrl}/reports`, { params })
    return res.data.data
  }

  async resolveReport(reportId: string, resolvedBy: string, resolvedByName: string, action: string, notes?: string): Promise<void> {
    await api.post(`${this.baseUrl}/reports/${reportId}/resolve`, {
      resolvedBy,
      resolvedByName,
      action,
      notes
    })
  }

  async dismissReport(reportId: string, resolvedBy: string, resolvedByName: string, notes?: string): Promise<void> {
    await api.post(`${this.baseUrl}/reports/${reportId}/dismiss`, {
      resolvedBy,
      resolvedByName,
      notes
    })
  }
}

export const adminService = new AdminService()

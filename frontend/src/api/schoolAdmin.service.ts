import { BaseService, ApiResponse } from './base.service'

export interface SchoolProfileUpdate {
  name?: string
  shortDescription?: string
  longDescription?: string
  contactPhone?: string
  contactEmail?: string
  address?: string
  city?: string
  district?: string
  locationLat?: number
  locationLng?: number
  socialLinksJson?: string
  openingHoursJson?: string
}

export interface SchoolSettingsUpdate { verified?: boolean; premium?: boolean; sponsoredRank?: number }

class SchoolAdminService extends BaseService {
  updateProfile(id: string, body: SchoolProfileUpdate) {
    return this.handleRequest(this.api.put<ApiResponse<any>>(`/api/schools/${id}`, body), 'Profile updated')
  }
  uploadMedia(id: string, file: File, mediaType: 'hero' | 'gallery' | 'video' | 'tour360') {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('mediaType', mediaType)
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/api/schools/${id}/media`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }), 'Media uploaded')
  }
  updateSettings(id: string, body: SchoolSettingsUpdate) {
    return this.handleRequest(this.api.put<ApiResponse<any>>(`/api/schools/${id}/settings`, body), 'Settings updated')
  }
  // Programs
  createProgram(schoolId: string, body: any) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/schools/${schoolId}/programs`, body), 'Program created')
  }
  listPrograms(schoolId: string, page = 0, size = 12) {
    return this.handleRequest<any>(this.api.get<ApiResponse<any>>(`/schools/${schoolId}/programs`, { params: { page, size } }))
  }
  updateProgram(id: string, body: any) {
    return this.handleRequest(this.api.put<ApiResponse<string>>(`/programs/${id}`, body), 'Program updated')
  }
  deleteProgram(id: string) {
    return this.handleRequest(this.api.delete<ApiResponse<string>>(`/programs/${id}`), 'Program deleted')
  }
  // Groups
  createGroup(schoolId: string, body: any) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/api/schools/${schoolId}/groups`, body), 'Group created')
  }
  listGroups(schoolId: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/api/schools/${schoolId}/groups`))
  }
  updateGroupStatus(id: string, status: string) {
    return this.handleRequest(this.api.put<ApiResponse<string>>(`/api/schools/groups/${id}/status`, null, { params: { status } }), 'Group status updated')
  }
  updateGroup(id: string, body: any) {
    return this.handleRequest(this.api.put<ApiResponse<string>>(`/api/schools/groups/${id}`, body), 'Group updated')
  }
  getGroupRoster(schoolId: string, groupId: string) {
    return this.handleRequest<any>(this.api.get<ApiResponse<any>>(`/api/schools/${schoolId}/groups/${groupId}/roster`))
  }

  // Enrollments
  enrollInGroup(groupId: string, body: { child_id: string; parent_id?: string; payment_plan_id?: string; discount_applied_json?: string }) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/groups/${groupId}/enroll`, body), 'Enrolled')
  }
  transferEnrollment(id: string, body: { to_group_id: string; effective_date?: string; reason?: string }) {
    return this.handleRequest<string>(this.api.put<ApiResponse<string>>(`/enrollments/${id}/transfer`, body), 'Transferred')
  }
  updateEnrollmentStatus(id: string, status: 'WITHDRAWN' | 'SUSPENDED', reason?: string) {
    return this.handleRequest<string>(this.api.put<ApiResponse<string>>(`/enrollments/${id}/status`, { status, reason }), 'Status updated')
  }
  deleteEnrollment(id: string) {
    return this.handleRequest<string>(this.api.delete<ApiResponse<string>>(`/enrollments/${id}`), 'Enrollment withdrawn')
  }

  // Teachers
  createTeacher(schoolId: string, body: any) {
    const payload = { ...body, school_id: schoolId }
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/schools/${schoolId}/teachers`, payload), 'Teacher created')
  }
  updateTeacher(teacherId: string, body: any) {
    return this.handleRequest(this.api.put<ApiResponse<string>>(`/teachers/${teacherId}`, body), 'Teacher updated')
  }
  listTeachers(schoolId: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/schools/${schoolId}/teachers`))
  }
  getTeacher(teacherId: string) {
    return this.handleRequest<any>(this.api.get<ApiResponse<any>>(`/teachers/${teacherId}`))
  }
  attachTeacherDocuments(teacherId: string, documents: { name: string; file_url: string; type?: string; meta_json?: string }[]) {
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/teachers/${teacherId}/documents`, { documents }), 'Documents attached')
  }

  // Attendance
  markAttendance(groupId: string, date: string, records: { child_id: string; status: string; note?: string; photoUrl?: string }[]) {
    return this.handleRequest<number>(this.api.post<ApiResponse<number>>(`/groups/${groupId}/attendance`, { date, records }), 'Attendance marked')
  }
  getChildAttendance(childId: string, from?: string, to?: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/children/${childId}/attendance`, { params: { from, to } }))
  }

  // Timesheet
  teacherCheckInOut(teacherId: string, checkIn: boolean) {
    return this.handleRequest<any>(this.api.post<ApiResponse<any>>(`/teachers/${teacherId}/timesheet?checkIn=${checkIn}`), checkIn ? 'Checked in' : 'Checked out')
  }
  getTeacherTimesheet(teacherId: string, from?: string, to?: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/teachers/${teacherId}/timesheet`, { params: { from, to } }))
  }

  // Finance & Expenses
  createExpense(schoolId: string, body: { vendor: string; amount: number; category: string; expense_date?: string; receipt_url?: string }) {
    const payload = { ...body, school_id: schoolId }
    return this.handleRequest<string>(this.api.post<ApiResponse<string>>(`/schools/${schoolId}/expenses`, payload), 'Expense created')
  }
  listExpenses(schoolId: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/schools/${schoolId}/expenses`))
  }
  getFinanceSummary(schoolId: string) {
    return this.handleRequest<any>(this.api.get<ApiResponse<any>>(`/schools/${schoolId}/finance/summary`))
  }

  // Payroll
  processPayroll(schoolId: string, year: number, month: number) {
    return this.handleRequest<any[]>(this.api.post<ApiResponse<any[]>>(`/schools/${schoolId}/payroll/process`, { school_id: schoolId, year, month }), 'Payroll processed')
  }
  listPayroll(schoolId: string) {
    return this.handleRequest<any[]>(this.api.get<ApiResponse<any[]>>(`/schools/${schoolId}/payroll`))
  }
  approvePayroll(paymentId: string) {
    return this.handleRequest<string>(this.api.put<ApiResponse<string>>(`/schools/payroll/${paymentId}/approve`, { payment_id: paymentId }), 'Payroll approved')
  }
  markPayrollPaid(paymentId: string, receiptUrl?: string) {
    return this.handleRequest<string>(this.api.put<ApiResponse<string>>(`/schools/payroll/${paymentId}/mark-paid`, { payment_id: paymentId, receipt_url: receiptUrl }), 'Marked as paid')
  }

  async exportFinance(schoolId: string, from?: string, to?: string, format: 'csv' | 'xlsx' = 'csv'): Promise<Blob> {
    const params: any = { format }
    if (from) params.from = from
    if (to) params.to = to
    const res = await this.api.get(`/schools/${schoolId}/finance/export`, {
      params,
      responseType: 'blob'
    })
    return res.data
  }
}

export const schoolAdminService = new SchoolAdminService()



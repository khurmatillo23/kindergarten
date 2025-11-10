import { apiClient } from './api-client'
import { API_CONFIG } from '../config/api.config'

export const api = apiClient

export type ApiResponse<T> = { success: boolean; message: string; data: T }

export type PagedResult<T> = {
  items: T[]
  page: number
  size: number
  total: number
  hasMore?: boolean
}

export type SchoolListItem = {
  id: string
  name: string
  type: 'KINDERGARTEN' | 'SCHOOL'
  city?: string
  district?: string
  verified?: boolean
  featured?: boolean
  searchScore?: number
}

export async function fetchSchools(params: Record<string, any>) {
  const res = await api.get<ApiResponse<PagedResult<SchoolListItem>>>(`${API_CONFIG.baseURL}/schools`, { params })
  return res.data.data
}

export type SchoolDetail = SchoolListItem & {
  address?: string
  locationLat?: number
  locationLng?: number
  shortDescription?: string
  longDescription?: string
  languages?: string[]
  curriculum?: string[]
  contactEmail?: string
  contactPhone?: string
}

export async function fetchSchool(id: string) {
  const res = await api.get<ApiResponse<SchoolDetail>>(`${API_CONFIG.baseURL}/schools/${id}`)
  return res.data.data
}

// Applications
export type SubmitApplicationPayload = {
  school_id: string
  program_id: string
  child_name: string
  child_birthdate: string
  notes?: string
  documents?: { file_url: string; type?: string }[]
}

export async function submitApplication(payload: SubmitApplicationPayload) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/applications`, payload)
  return res.data.data
}

export type ApplicationSummary = {
  id: string
  schoolId?: string
  schoolName?: string
  programId?: string
  programName?: string
  parentId?: string
  parentName?: string
  childName: string
  status: string
  [key: string]: any
}

function normaliseApplicationSummary(item: any): ApplicationSummary {
  return {
    ...item,
    schoolId: item.schoolId ?? item.school_id,
    schoolName: item.schoolName ?? item.school_name,
    programId: item.programId ?? item.program_id,
    programName: item.programName ?? item.program_name,
    parentId: item.parentId ?? item.parent_id,
    parentName: item.parentName ?? item.parent_name,
    childName: item.childName ?? item.child_name
  }
}

export async function listMyApplications() {
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/applications/mine`)
  return res.data.data.map(normaliseApplicationSummary)
}

export async function listSchoolApplicants(schoolId: string, status?: string) {
  const params = status ? { status } : undefined
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/applications/school/${schoolId}`, { params })
  return res.data.data.map(normaliseApplicationSummary)
}

export async function changeApplicationStatus(id: string, body: { status: string; reason?: string; position?: number }) {
  await api.put(`${API_CONFIG.baseURL}/applications/${id}/status`, body)
}

export async function uploadApplicationDocs(id: string, documents: { file_url: string; type?: string }[]) {
  await api.post(`${API_CONFIG.baseURL}/applications/${id}/documents`, { documents })
}

export async function getApplication(id: string) {
  const res = await api.get<ApiResponse<any>>(`${API_CONFIG.baseURL}/applications/${id}`)
  return res.data.data
}

// Payments
export interface InvoiceDto {
  id: string
  parentId: string
  schoolId: string
  applicationId: string
  amount: number
  currency: string
  status: string
  createdAt: string
  paidAt?: string
  paymentUrl?: string
}

export type CreateInvoicePayload = {
  applicationId: string
  parentId: string
  schoolId: string
  amount: number
  currency: string
}

export async function createInvoice(payload: CreateInvoicePayload) {
  const res = await api.post<ApiResponse<InvoiceDto>>(`${API_CONFIG.baseURL}/payments/create`, payload)
  return res.data.data
}

export interface Plan {
  id: string
  name: string
  pricePerMonth: number
  features?: string
}

export interface Subscription {
  id: string
  schoolId: string
  planId: string
  planName: string
  startDate: string
  endDate: string
  status: string
}

export async function listPlans() {
  const res = await api.get<ApiResponse<Plan[]>>(`${API_CONFIG.baseURL}/payments/plans`)
  return res.data.data
}

export async function subscribePlan(schoolId: string, planId: string) {
  const res = await api.post<ApiResponse<Subscription>>(`${API_CONFIG.baseURL}/payments/subscriptions/subscribe`, { schoolId, planId })
  return res.data.data
}

export async function listSubscriptions(schoolId: string) {
  if (!schoolId) return [] as Subscription[]
  const res = await api.get<ApiResponse<Subscription[]>>(`${API_CONFIG.baseURL}/payments/subscriptions/${schoolId}`)
  return res.data.data
}

// CRM
export type Announcement = { id: string; title: string; content?: string; publishedAt?: string }

export async function fetchAnnouncements(schoolId: string) {
  const res = await api.get<ApiResponse<Announcement[]>>(`${API_CONFIG.baseURL}/crm/announcements`, { params: { school_id: schoolId } })
  return res.data.data
}

export async function listLeads(schoolId: string, status?: string) {
  const params: Record<string, any> = { school_id: schoolId }
  if (status) params.status = status
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/crm/leads`, { params })
  return res.data.data
}

export async function sendMessage(body: { schoolId: string; parentId: string; content: string }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/crm/messages`, {
    school_id: body.schoolId,
    parent_id: body.parentId,
    content: body.content
  })
  return res.data.data
}

export async function createAnnouncement(body: { schoolId: string; title: string; content?: string; targetGroup?: string }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/crm/announcements`, {
    school_id: body.schoolId,
    title: body.title,
    content: body.content,
    target_group: body.targetGroup
  })
  return res.data.data
}

// Children
export async function listChildren(parentId: string) {
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/children`, { params: { parentId } })
  return res.data.data
}

export async function createChild(body: { parentId: string; name: string; birthdate: string; gender?: string; educationStage?: string; interests?: string[] }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/children`, body)
  return res.data.data
}

export async function getChildTimeline(childId: string) {
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/children/${childId}/timeline`)
  return res.data.data
}

export async function addChildTimeline(childId: string, body: { title: string; description?: string; date: string; mediaUrl?: string }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/children/${childId}/timeline`, body)
  return res.data.data
}

export async function addChildPhoto(childId: string, body: { photoUrl: string; uploadedBy?: string; visibility: 'PRIVATE' | 'SHARED' }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/children/${childId}/photos`, body)
  return res.data.data
}

export async function addChildAchievement(childId: string, body: { title: string; description?: string; certificateUrl?: string; dateAwarded: string }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/children/${childId}/achievements`, body)
  return res.data.data
}

// Reviews
export async function listReviews(schoolId: string) {
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/reviews/${schoolId}`)
  return res.data.data
}

export async function addReview(body: { schoolId: string; parentId: string; rating: number; comment?: string }) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/reviews`, body)
  return res.data.data
}

// Admin
export interface SchoolVerification {
  id: string
  schoolId: string
  schoolName?: string
  status: string
  reviewedBy?: string
  verifiedAt?: string
  notes?: string
  submittedAt?: string
}

export async function adminMetrics() {
  const res = await api.get<ApiResponse<Record<string, any>>>(`${API_CONFIG.baseURL}/admin/metrics`)
  return res.data.data
}

export async function adminPendingSchools() {
  const res = await api.get<ApiResponse<SchoolVerification[]>>(`${API_CONFIG.baseURL}/admin/schools/pending`)
  return res.data.data
}

export async function adminVerifySchool(schoolId: string, status: 'APPROVED' | 'REJECTED', notes: string | undefined, reviewedBy: string) {
  await api.put(`${API_CONFIG.baseURL}/admin/schools/${schoolId}/verify`, {
    status,
    notes,
    reviewedBy
  })
}

export async function adminListReports(status?: string) {
  const res = await api.get<ApiResponse<any[]>>(`${API_CONFIG.baseURL}/admin/reports`, { params: status ? { status } : undefined })
  return res.data.data
}

export async function adminResolveReport(id: string, resolvedBy: string, resolvedByName: string, action: string, notes?: string) {
  await api.post(`${API_CONFIG.baseURL}/admin/reports/${id}/resolve`, {
    resolvedBy,
    resolvedByName,
    action,
    notes
  })
}

export async function adminSetFeatured(schoolId: string, featured: boolean) {
  await api.put(`${API_CONFIG.baseURL}/admin/schools/featured`, {
    schoolId,
    featured
  })
}

// Auth
export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  userId: string
  role: string
  name: string
  email: string
}

export interface RegisterRequest {
  name: string
  email: string
  phone: string
  password: string
  role: 'PARENT' | 'SCHOOL_ADMIN' | 'PLATFORM_ADMIN'
}

export async function authLogin(email: string, password: string) {
  const res = await api.post<ApiResponse<AuthResponse>>(`${API_CONFIG.baseURL}/auth/login`, { email, password })
  return res.data.data
}

export async function authRegister(payload: RegisterRequest) {
  const res = await api.post<ApiResponse<string>>(`${API_CONFIG.baseURL}/auth/register`, payload)
  return res.data.data
}

// AI Service
export async function getRecommendedSchools(childId: string, city?: string, budget?: number) {
  const params: Record<string, any> = { childId }
  if (city) params.city = city
  if (budget) params.budget = budget
  const res = await api.get<ApiResponse<SchoolListItem[]>>(`${API_CONFIG.baseURL}/ai/recommend-schools`, { params })
  return res.data.data
}

export async function generateChildSummary(childId: string) {
  const res = await api.post<ApiResponse<{ summary: string }>>(`${API_CONFIG.baseURL}/ai/generate-child-summary/${childId}`)
  return res.data.data
}



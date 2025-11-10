// API Configuration
// Create a .env file in the frontend root with: VITE_API_URL=http://localhost:8080

export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
}

export const API_ENDPOINTS = {
  // Schools
  schools: '/schools',
  schoolDetail: (id: string) => `/schools/${id}`,
  schoolPrograms: (id: string) => `/schools/${id}/programs`,
  publicSchools: '/api/public/schools',
  publicSchoolsNearby: '/api/public/schools/nearby',
  publicSchoolSummary: (id: string) => `/api/public/schools/${id}/summary`,
  
  // Applications
  applications: '/applications',
  applicationDetail: (id: string) => `/applications/${id}`,
  applicationStatus: (id: string) => `/applications/${id}/status`,
  
  // Children
  children: '/children',
  childDetail: (id: string) => `/children/${id}`,
  
  // Media
  mediaUpload: '/media/upload',
  mediaList: '/media',
  schoolMedia: (id: string) => `/schools/${id}/media`,
  mediaApprove: (id: string) => `/media/${id}/approve`,
  mediaReject: (id: string) => `/media/${id}/reject`,
  
  // Payments
  payments: '/payments',
  paymentPlans: '/payments/plans',
  
  // Auth
  authLogin: '/auth/login',
  
  // CRM
  crmLeads: '/crm/leads',
  crmMessages: '/crm/messages',
  crmAnnouncements: '/crm/announcements',
  
  // Admin
  adminMetrics: '/admin/metrics',
  adminVerification: '/admin/verification',
  adminReports: '/admin/reports',
  adminFeatured: '/admin/featured',
  
  // Reviews
  reviews: '/reviews',
}


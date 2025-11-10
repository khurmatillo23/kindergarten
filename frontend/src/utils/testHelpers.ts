/**
 * Test Helper Utilities
 * Functions to help with E2E testing and validation
 */

/**
 * Generate a valid demo parent UUID
 */
export function generateDemoParentId(): string {
  const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
  
  localStorage.setItem('demo_user_id', uuid)
  localStorage.setItem('demo_user_role', 'PARENT')
  
  return uuid
}

/**
 * Clear all demo data
 */
export function clearDemoData(): void {
  localStorage.removeItem('demo_user_id')
  localStorage.removeItem('demo_user_role')
  localStorage.removeItem('demo_user_name')
  localStorage.removeItem('demo_user_email')
  localStorage.removeItem('admin_token')
  localStorage.removeItem('auth_user')
  localStorage.removeItem('auth_timestamp')
  localStorage.removeItem('darkMode')
}

/**
 * Set demo user with specific role
 */
export function setDemoUser(role: 'PARENT' | 'SCHOOL_ADMIN' | 'PLATFORM_ADMIN'): void {
  const userId = generateDemoParentId()
  const names = {
    PARENT: 'Demo Parent',
    SCHOOL_ADMIN: 'Demo School Admin',
    PLATFORM_ADMIN: 'Demo Platform Admin',
  }
  const emails = {
    PARENT: 'parent@demo.com',
    SCHOOL_ADMIN: 'school@demo.com',
    PLATFORM_ADMIN: 'admin@demo.com',
  }
  
  localStorage.setItem('demo_user_id', userId)
  localStorage.setItem('demo_user_role', role)
  localStorage.setItem('demo_user_name', names[role])
  localStorage.setItem('demo_user_email', emails[role])
  localStorage.setItem('admin_token', `demo-token-${Date.now()}`)
  localStorage.setItem('auth_timestamp', Date.now().toString())
}

/**
 * Check if API endpoint is reachable
 */
export async function checkEndpoint(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'HEAD' })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Validate all backend services are running
 */
export async function validateBackendServices(): Promise<{
  healthy: string[]
  unhealthy: string[]
}> {
  const services = [
    { name: 'Gateway', port: 8080 },
    { name: 'Auth', port: 8088 },
    { name: 'Admin', port: 8081 },
    { name: 'School', port: 8082 },
    { name: 'Application', port: 8083 },
    { name: 'Child', port: 8084 },
    { name: 'CRM', port: 8085 },
    { name: 'Review', port: 8086 },
    { name: 'Payment', port: 8087 },
    { name: 'Media', port: 8090 },
    { name: 'Notification', port: 8089 },
    { name: 'AI', port: 8092 },
  ]
  
  const results = await Promise.all(
    services.map(async (service) => ({
      name: service.name,
      healthy: await checkEndpoint(`http://localhost:${service.port}/actuator/health`),
    }))
  )
  
  return {
    healthy: results.filter((r) => r.healthy).map((r) => r.name),
    unhealthy: results.filter((r) => !r.healthy).map((r) => r.name),
  }
}

/**
 * Log API request for debugging
 */
export function logApiRequest(method: string, url: string, status: number, time: number): void {
  const emoji = status >= 200 && status < 300 ? '✅' : '❌'
  console.log(`${emoji} ${method} ${url} → ${status} (${time}ms)`)
}

/**
 * Monitor console errors
 */
export function startErrorMonitoring(): () => void {
  const errors: any[] = []
  
  const originalError = console.error
  console.error = (...args: any[]) => {
    errors.push({
      timestamp: new Date().toISOString(),
      message: args.join(' '),
    })
    originalError.apply(console, args)
  }
  
  // Return cleanup function
  return () => {
    console.error = originalError
    console.log('=== Captured Errors ===')
    console.table(errors)
  }
}

/**
 * Check for CORS errors in network requests
 */
export function detectCorsErrors(): void {
  const originalFetch = window.fetch
  
  window.fetch = async (...args) => {
    try {
      const response = await originalFetch(...args)
      return response
    } catch (error: any) {
      if (error.message.includes('CORS')) {
        console.error('🚨 CORS Error Detected:', error)
        console.error('URL:', args[0])
      }
      throw error
    }
  }
}

/**
 * Measure page load performance
 */
export function measurePerformance(): {
  loadTime: number
  domReady: number
  firstPaint: number
} {
  const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  
  return {
    loadTime: perf.loadEventEnd - perf.fetchStart,
    domReady: perf.domContentLoadedEventEnd - perf.fetchStart,
    firstPaint: perf.responseStart - perf.fetchStart,
  }
}

/**
 * Test data generators
 */
export const testData = {
  child: () => ({
    name: `Test Child ${Math.floor(Math.random() * 1000)}`,
    birthdate: '2018-05-15',
    gender: 'Male',
    education_stage: 'Kindergarten',
    interests: ['Art', 'Music', 'Sports'],
  }),
  
  application: (childId: string, schoolId: string) => ({
    child_id: childId,
    school_id: schoolId,
    grade: 'Pre-K',
    start_date: '2024-09-01',
    notes: 'Test application',
  }),
  
  school: () => ({
    name: `Test School ${Math.floor(Math.random() * 1000)}`,
    type: 'KINDERGARTEN',
    city: 'Tashkent',
    district: 'Chilanzar',
    address: '123 Test Street',
    short_description: 'A test school',
  }),
}

/**
 * Validate form data
 */
export function validateChild(data: any): string[] {
  const errors: string[] = []
  
  if (!data.name || data.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters')
  }
  
  if (!data.birthdate) {
    errors.push('Birthdate is required')
  } else {
    const date = new Date(data.birthdate)
    const now = new Date()
    if (date > now) {
      errors.push('Birthdate cannot be in the future')
    }
  }
  
  return errors
}

/**
 * Check localStorage quota
 */
export function checkLocalStorageQuota(): {
  used: number
  available: number
  percentage: number
} {
  let used = 0
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      used += localStorage[key].length + key.length
    }
  }
  
  // Typical quota is 5-10MB, we'll assume 5MB
  const quota = 5 * 1024 * 1024
  
  return {
    used,
    available: quota - used,
    percentage: (used / quota) * 100,
  }
}

/**
 * Export all data for debugging
 */
export function exportDebugData(): string {
  const data = {
    localStorage: { ...localStorage },
    sessionStorage: { ...sessionStorage },
    userAgent: navigator.userAgent,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    performance: measurePerformance(),
    timestamp: new Date().toISOString(),
  }
  
  return JSON.stringify(data, null, 2)
}

/**
 * Console helper for testing
 */
export const testConsole = {
  group: (title: string) => {
    console.group(`🧪 ${title}`)
  },
  
  pass: (message: string) => {
    console.log(`✅ ${message}`)
  },
  
  fail: (message: string) => {
    console.error(`❌ ${message}`)
  },
  
  info: (message: string) => {
    console.info(`ℹ️  ${message}`)
  },
  
  end: () => {
    console.groupEnd()
  },
}

// Make test helpers available globally in development
if (import.meta.env.DEV) {
  (window as any).testHelpers = {
    generateDemoParentId,
    clearDemoData,
    setDemoUser,
    validateBackendServices,
    measurePerformance,
    exportDebugData,
    testData,
    testConsole,
  }
  
  console.log('🧪 Test helpers loaded! Access via window.testHelpers')
}


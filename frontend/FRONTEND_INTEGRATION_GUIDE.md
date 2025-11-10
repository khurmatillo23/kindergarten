# Frontend Integration Guide - Phase 8

## Overview

This guide documents the frontend integration with the gateway-first authentication architecture. The frontend uses a centralized API client with automatic token refresh, role-aware UI, and graceful error handling.

---

## 1. Global Behavior

### API Client Configuration

**File**: `frontend/src/lib/api-client.ts`

The centralized API client provides:
- Automatic token refresh on 401 responses
- Access token stored in memory (not localStorage)
- Refresh token stored in localStorage (consider httpOnly cookie in production)
- Automatic retry of original request after token refresh
- Graceful error handling

**Key Features:**
```typescript
// Access token in memory (more secure)
let accessToken: string | null = null

// Refresh token in localStorage (or httpOnly cookie)
localStorage.setItem('refresh_token', refreshToken)

// Automatic refresh on 401
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      const newToken = await refreshAccessToken()
      // Retry original request
      return api(originalRequest)
    }
  }
)
```

### Environment Configuration

**File**: `frontend/.env`
```env
VITE_API_URL=http://localhost:8080
```

All API calls use `VITE_API_URL` pointing to the gateway base URL.

### Request Flow

```
User Action
    ↓
API Call (with access token)
    ↓
Gateway validates token
    ↓
[If 401] → Refresh token → Retry request
    ↓
[If refresh fails] → Redirect to login
    ↓
Response
```

---

## 2. Public Pages

### Whitelisted Endpoints

Public pages work **without authentication tokens**:

- `/schools` - Schools listing
- `/schools/search` - School search
- `/api/public/schools/**` - Public school data
- `/reviews/**` - Reviews
- `/auth/public-key` - Public key endpoint

**Implementation:**
```typescript
// Public endpoints don't require Authorization header
function isPublicPath(path: string): boolean {
  const publicPaths = [
    '/auth/login',
    '/auth/register',
    '/api/public',
    '/schools',
    '/schools/search',
    '/reviews',
  ]
  return publicPaths.some(publicPath => path.startsWith(publicPath))
}

// Only add Authorization header if token exists
if (token && !isPublicPath(path)) {
  config.headers.Authorization = `Bearer ${token}`
}
```

### Example: Public School Listing

```typescript
// No token required
const response = await apiClient.get('/schools')
// Works without authentication
```

---

## 3. Role-Aware UI

### Important: Backend Enforcement

**⚠️ Frontend role checks are for UX only. Backend enforces all authorization.**

```typescript
// Frontend: Show/hide UI elements
const { hasRole } = useAuth()

{hasRole('SCHOOL_ADMIN') && (
  <button>Edit School</button>
)}

// Backend: Actually enforces authorization
@PreAuthorize("hasRole('SCHOOL_ADMIN')")
@PutMapping("/schools/{id}")
public ResponseEntity<...> updateSchool(...) {
  // Backend validates role
}
```

### Role-Based UI Components

```typescript
// Conditional rendering based on role
function SchoolDashboard() {
  const { user, hasRole } = useAuth()
  
  return (
    <div>
      {hasRole('SCHOOL_ADMIN') && (
        <SchoolAdminPanel />
      )}
      {hasRole('PLATFORM_ADMIN') && (
        <PlatformAdminPanel />
      )}
    </div>
  )
}
```

---

## 4. Offline Behavior & Error Handling

### Error Handling Strategy

**File**: `frontend/src/api/base.service.ts`

```typescript
protected handleError(error: AxiosError) {
  if (error.response?.status === 401) {
    // Handled by API client interceptor (token refresh)
    return
  } else if (error.response?.status === 403) {
    toast.error('You do not have permission to perform this action.')
  } else if (error.request) {
    // Network error
    toast.error('Network error. Please check your connection.')
  } else {
    toast.error('An unexpected error occurred')
  }
}
```

### Error Boundary

**File**: `frontend/src/components/ErrorBoundary.tsx`

Catches React errors and displays user-friendly error messages:

```typescript
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

### Network Failure Handling

```typescript
// Automatic retry on network failures (via axios)
api.interceptors.response.use(
  response => response,
  async error => {
    if (!error.response && error.request) {
      // Network error - show offline message
      toast.error('Network error. Please check your connection.')
    }
    return Promise.reject(error)
  }
)
```

---

## 5. Token Management

### Access Token (In Memory)

```typescript
// Stored in memory (not localStorage)
let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
}
```

**Why in memory?**
- More secure (not accessible via XSS)
- Automatically cleared on page refresh
- Reduces risk of token theft

### Refresh Token (Storage)

```typescript
// Stored in localStorage (consider httpOnly cookie in production)
localStorage.setItem('refresh_token', refreshToken)

// Or use httpOnly cookie (recommended for production):
// Set-Cookie: refreshToken=...; HttpOnly; Secure; SameSite=Strict
```

### Token Refresh Flow

```
1. Request with access token
   ↓
2. Gateway returns 401 (token expired)
   ↓
3. API client intercepts 401
   ↓
4. Calls POST /auth/refresh with refresh token
   ↓
5. Receives new access + refresh tokens
   ↓
6. Stores new tokens
   ↓
7. Retries original request with new access token
   ↓
8. Returns response
```

### Refresh Failure

If refresh fails:
1. Clear all tokens
2. Dispatch `auth:refresh-failed` event
3. Auth context redirects to login
4. Show "Session expired" message

---

## 6. E2E Tests

### Test Structure

**Location**: `frontend/e2e/cypress/e2e/`

**Test Files:**
- `public-pages.cy.ts` - Public pages without auth
- `auth-flow.cy.ts` - Login, logout, token refresh
- `parent-flow.cy.ts` - Parent user journey
- `school-admin-flow.cy.ts` - School admin journey

### Running Tests

```bash
# Install Cypress (if not already installed)
npm install --save-dev cypress

# Run tests in headless mode
npx cypress run

# Run tests in interactive mode
npx cypress open
```

### Test Scenarios

#### 1. Public Search & School View
```typescript
it('should display schools listing without authentication', () => {
  cy.visit('/schools')
  cy.get('[data-testid="school-list"]').should('exist')
})
```

#### 2. Login → Parent Dashboard → Application
```typescript
it('should complete full parent flow', () => {
  cy.loginAsParent()
  cy.visit('/parent/dashboard')
  cy.get('[data-testid="create-application-button"]').click()
  // ... fill form and submit
})
```

#### 3. School Admin → Update School Profile
```typescript
it('should update school profile', () => {
  cy.loginAsSchoolAdmin()
  cy.visit('/school/profile')
  cy.get('[data-testid="edit-school-button"]').click()
  // ... update and save
})
```

### Custom Commands

**File**: `frontend/e2e/cypress/support/commands.ts`

```typescript
// Login helper
cy.login('user@example.com', 'password')

// Role-specific login
cy.loginAsParent()
cy.loginAsSchoolAdmin()

// Auth assertions
cy.shouldBeAuthenticated()
cy.shouldHaveRole('PARENT')
```

---

## 7. Request Flow Diagrams

### Protected Request Flow

```
┌─────────────┐
│   Frontend  │
│  Component  │
└──────┬──────┘
       │
       │ 1. API Call
       │    Authorization: Bearer <accessToken>
       ▼
┌─────────────┐
│ API Client  │
│ (axios)     │
└──────┬──────┘
       │
       │ 2. Add Authorization header
       ▼
┌─────────────┐
│   Gateway   │
│  (Port 8080)│
└──────┬──────┘
       │
       │ 3. Validate token
       │    (introspect or local validation)
       ▼
┌─────────────┐
│ Auth Service│
│ (Port 8088) │
└──────┬──────┘
       │
       │ 4. Token valid?
       │    Yes → Inject X-User-Id, X-User-Roles
       │    No → Return 401
       ▼
┌─────────────┐
│   Service   │
│ (e.g. School)│
└──────┬──────┘
       │
       │ 5. Process request
       │    (with X-User-Id header)
       ▼
┌─────────────┐
│   Response  │
└─────────────┘
```

### Token Refresh Flow

```
┌─────────────┐
│   Frontend    │
│  API Request  │
└──────┬────────┘
       │
       │ 1. Request with expired token
       ▼
┌─────────────┐
│   Gateway   │
└──────┬──────┘
       │
       │ 2. Returns 401
       ▼
┌─────────────┐
│ API Client  │
│ Interceptor │
└──────┬──────┘
       │
       │ 3. Intercept 401
       │    Check if public endpoint
       │    If not, trigger refresh
       ▼
┌─────────────┐
│ POST /auth/ │
│  refresh    │
└──────┬──────┘
       │
       │ 4. Refresh token
       │    Body: { refreshToken }
       ▼
┌─────────────┐
│ Auth Service│
└──────┬──────┘
       │
       │ 5. Validate refresh token
       │    Issue new access + refresh tokens
       ▼
┌─────────────┐
│ API Client  │
└──────┬──────┘
       │
       │ 6. Store new tokens
       │    Retry original request
       ▼
┌─────────────┐
│   Success   │
└─────────────┘
```

---

## 8. Implementation Checklist

### Completed ✅
- [x] Centralized API client with token refresh
- [x] Access token in memory
- [x] Refresh token in storage
- [x] 401 handling with automatic refresh
- [x] Public endpoints work without tokens
- [x] Error handling for network failures
- [x] Error boundary component
- [x] E2E test structure
- [x] Custom Cypress commands

### Pending ⚠️
- [ ] Update login page to use new auth flow
- [ ] Update all service calls to use new API client
- [ ] Add httpOnly cookie support for refresh token
- [ ] Complete E2E test scenarios
- [ ] Add offline detection
- [ ] Add request retry logic for network failures

---

## 9. Security Considerations

### Access Token Storage
- ✅ Stored in memory (not localStorage)
- ✅ Automatically cleared on page refresh
- ✅ Not accessible via XSS attacks

### Refresh Token Storage
- ⚠️ Currently in localStorage (consider httpOnly cookie)
- ✅ Should be httpOnly cookie in production
- ✅ Secure flag for HTTPS
- ✅ SameSite=Strict to prevent CSRF

### Token Refresh
- ✅ Only one refresh request at a time
- ✅ Prevents refresh token reuse
- ✅ Automatic cleanup on refresh failure

---

## 10. Troubleshooting

### Issue: Token refresh not working
**Solution**: Check that refresh token is stored correctly:
```typescript
localStorage.getItem('refresh_token')
```

### Issue: 401 on public endpoints
**Solution**: Verify endpoint is in `isPublicPath()` function

### Issue: Infinite refresh loop
**Solution**: Check `_retry` flag is set correctly in interceptor

### Issue: Network errors not handled
**Solution**: Verify error interceptor is registered in API client

---

## Summary

The frontend now has:
- ✅ Centralized API client with automatic token refresh
- ✅ Secure token storage (access token in memory)
- ✅ Public pages work without authentication
- ✅ Role-aware UI (backend enforces authorization)
- ✅ Graceful error handling
- ✅ E2E test structure

**Next Steps:**
1. Update login page to use new auth flow
2. Test token refresh in development
3. Complete E2E test scenarios
4. Consider httpOnly cookie for refresh token in production


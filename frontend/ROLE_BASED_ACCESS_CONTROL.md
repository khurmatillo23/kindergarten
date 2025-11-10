# Role-Based Access Control (RBAC) Documentation

## ✅ Implemented Features

### 1. **Authentication Context**
Location: `frontend/src/contexts/AuthContext.tsx`

**Features:**
- ✅ Global auth state management
- ✅ User info + role storage (localStorage)
- ✅ Token management
- ✅ Session timeout (24 hours)
- ✅ Auto-logout on session expiry
- ✅ Login/Logout with toast notifications
- ✅ Role checking helper (`hasRole()`)
- ✅ Default route helper (`getDefaultRoute()`)

### 2. **Protected Routes**
Location: `frontend/src/components/ProtectedRoute.tsx`

**Features:**
- ✅ Redirects to login if not authenticated
- ✅ Redirects to `/unauthorized` if wrong role
- ✅ Loading state while checking auth
- ✅ Saves attempted location for redirect after login

### 3. **Role-Based Routing**
Location: `frontend/src/App.tsx`

**Route Structure:**
```
Public Routes (No Auth Required)
  ├─ / → Home
  ├─ /schools → School List
  ├─ /schools/:id → School Details
  ├─ /apply → Application Form
  └─ /admin/login → Login Page

Parent Routes (PARENT role required)
  ├─ /parent/dashboard
  ├─ /parent/children
  ├─ /parent/applications
  └─ /parent/applications/:id

School Routes (SCHOOL_ADMIN role required)
  ├─ /school/dashboard
  ├─ /school/admin/crm
  ├─ /school/admin/applicants
  └─ /school/admin/billing

Admin Routes (PLATFORM_ADMIN role required)
  ├─ /admin/dashboard
  ├─ /admin/verification
  ├─ /admin/reports
  └─ /admin/featured

Error Routes
  ├─ /unauthorized → 403 Page
  └─ /* → 404 Page
```

---

## 🔐 User Roles

### 1. **PARENT**
- **Home Page:** `/parent/dashboard`
- **Access:**
  - ✅ Can view schools
  - ✅ Can submit applications
  - ✅ Can manage children profiles
  - ✅ Can view own applications
  - ❌ Cannot access school admin pages
  - ❌ Cannot access platform admin pages

### 2. **SCHOOL_ADMIN**
- **Home Page:** `/school/dashboard`
- **Access:**
  - ✅ Can view school info
  - ✅ Can manage applications for their school
  - ✅ Can use CRM features
  - ✅ Can manage billing
  - ❌ Cannot access parent pages
  - ❌ Cannot access platform admin pages

### 3. **PLATFORM_ADMIN**
- **Home Page:** `/admin/dashboard`
- **Access:**
  - ✅ Can verify schools
  - ✅ Can view reports
  - ✅ Can feature schools
  - ✅ Can access all admin features
  - ❌ Cannot access parent/school dashboards (by role, but can via settings if needed)

---

## 🚀 How It Works

### Login Flow

```typescript
// User selects role and logs in
login(userId, role, name, email, token)
  ↓
// Auth context stores user info in state + localStorage
localStorage.setItem('demo_user_id', userId)
localStorage.setItem('demo_user_role', role)
localStorage.setItem('session_timestamp', Date.now())
  ↓
// User is redirected to their default dashboard
PARENT → /parent/dashboard
SCHOOL_ADMIN → /school/dashboard
PLATFORM_ADMIN → /admin/dashboard
```

### Protected Route Flow

```typescript
// User tries to access /admin/dashboard
  ↓
<ProtectedRoute requiredRole="PLATFORM_ADMIN">
  ↓
// Check 1: Is user authenticated?
if (!isAuthenticated) {
  → Redirect to /admin/login
}
  ↓
// Check 2: Does user have required role?
if (!hasRole('PLATFORM_ADMIN')) {
  → Redirect to /unauthorized
}
  ↓
// ✅ All checks passed
→ Render AdminDashboard
```

### Logout Flow

```typescript
// User clicks logout in topbar
logout()
  ↓
// Clear user state
setUser(null)
  ↓
// Clear ALL localStorage auth data
localStorage.removeItem('demo_user_id')
localStorage.removeItem('demo_user_role')
localStorage.removeItem('demo_user_name')
localStorage.removeItem('demo_user_email')
localStorage.removeItem('admin_token')
localStorage.removeItem('session_timestamp')
  ↓
// Show success toast
toast.success('Logged out successfully')
  ↓
// Redirect to login
navigate('/admin/login')
```

---

## 💾 Session Management

### Session Data Stored in localStorage:
```javascript
{
  "demo_user_id": "uuid-string",
  "demo_user_role": "PARENT" | "SCHOOL_ADMIN" | "PLATFORM_ADMIN",
  "demo_user_name": "John Doe",
  "demo_user_email": "john@example.com",
  "admin_token": "jwt-token-string",
  "session_timestamp": "1234567890"
}
```

### Session Validation:
- **Timeout:** 24 hours
- **Check:** On app initialization
- **Action if expired:** Auto-logout + clear storage + show error toast

---

## 🛡️ Security Features

### 1. **Authentication Required**
```typescript
// All dashboard routes require authentication
<ProtectedRoute>
  <ParentDashboardLayout />
</ProtectedRoute>
```

### 2. **Role Verification**
```typescript
// Each dashboard layout checks for specific role
<ProtectedRoute requiredRole="PARENT">
  <ParentDashboardLayout />
</ProtectedRoute>
```

### 3. **Multiple Role Support**
```typescript
// Can specify multiple allowed roles
<ProtectedRoute requiredRole={['PARENT', 'SCHOOL_ADMIN']}>
  <SomeSharedPage />
</ProtectedRoute>
```

### 4. **Attempted Route Memory**
```typescript
// If user tries to access /parent/children without login:
// 1. Redirected to /admin/login
// 2. After successful login → back to /parent/children
```

### 5. **Session Expiry**
```typescript
// Sessions expire after 24 hours
// User must login again
// Old session data is cleared automatically
```

---

## 📝 Usage Examples

### Example 1: Check if User is Authenticated

```typescript
import { useAuth } from '../contexts/AuthContext'

function MyComponent() {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <p>Please login</p>
  }

  return <p>Welcome, {user?.name}!</p>
}
```

### Example 2: Check User Role

```typescript
import { useAuth } from '../contexts/AuthContext'

function MyComponent() {
  const { hasRole } = useAuth()

  if (hasRole('PARENT')) {
    return <ParentView />
  }

  if (hasRole('SCHOOL_ADMIN')) {
    return <SchoolView />
  }

  return <GuestView />
}
```

### Example 3: Manual Logout

```typescript
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

function LogoutButton() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return <button onClick={handleLogout}>Logout</button>
}
```

### Example 4: Get User's Default Dashboard

```typescript
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

function GoHomeButton() {
  const { getDefaultRoute } = useAuth()
  const navigate = useNavigate()

  return (
    <button onClick={() => navigate(getDefaultRoute())}>
      Go to Dashboard
    </button>
  )
}
```

### Example 5: Conditional Rendering by Role

```typescript
import { useAuth } from '../contexts/AuthContext'

function Navigation() {
  const { user, hasRole } = useAuth()

  return (
    <nav>
      {hasRole('PARENT') && (
        <Link to="/parent/children">My Children</Link>
      )}
      
      {hasRole('SCHOOL_ADMIN') && (
        <Link to="/school/admin/crm">CRM</Link>
      )}
      
      {hasRole('PLATFORM_ADMIN') && (
        <Link to="/admin/verification">Verification</Link>
      )}
    </nav>
  )
}
```

---

## 🔄 Testing Role-Based Access

### Test Scenario 1: Parent Login
```
1. Go to /admin/login
2. Select "Parent" role
3. Click "Continue as PARENT"
4. ✅ Should redirect to /parent/dashboard
5. Try accessing /school/dashboard
6. ❌ Should redirect to /unauthorized
7. Click "Go to My Dashboard"
8. ✅ Should go back to /parent/dashboard
```

### Test Scenario 2: School Admin Login
```
1. Go to /admin/login
2. Select "School Admin" role
3. Click "Continue as SCHOOL ADMIN"
4. ✅ Should redirect to /school/dashboard
5. Try accessing /admin/dashboard
6. ❌ Should redirect to /unauthorized
7. Logout via topbar
8. ✅ Should redirect to /admin/login
9. ✅ localStorage should be cleared
```

### Test Scenario 3: Platform Admin Login
```
1. Go to /admin/login
2. Select "Platform Admin" role
3. Click "Continue as PLATFORM ADMIN"
4. ✅ Should redirect to /admin/dashboard
5. Try accessing /parent/dashboard
6. ❌ Should redirect to /unauthorized
7. Click browser back
8. ✅ Should return to previous page
```

### Test Scenario 4: Session Expiry
```
1. Login as any role
2. Manually set session_timestamp in localStorage to old date:
   localStorage.setItem('session_timestamp', '0')
3. Refresh page
4. ✅ Should be logged out
5. ✅ Should see "Session expired" toast
6. ✅ Should redirect to /admin/login
```

### Test Scenario 5: Direct URL Access
```
1. As PARENT, try to access: /school/dashboard
2. ✅ Should redirect to /unauthorized
3. As SCHOOL_ADMIN, try to access: /admin/dashboard
4. ✅ Should redirect to /unauthorized
5. As PLATFORM_ADMIN, try to access: /parent/dashboard
6. ✅ Should redirect to /unauthorized
```

---

## 🐛 Troubleshooting

### Issue: Always redirected to login
**Solution:**
- Check localStorage has `demo_user_id` and `demo_user_role`
- Check `session_timestamp` is not expired
- Open console and check for errors in AuthContext

### Issue: Can access pages I shouldn't
**Solution:**
- Check ProtectedRoute has correct `requiredRole` prop
- Verify AuthContext is wrapping App component
- Clear browser cache and localStorage

### Issue: Session expires immediately
**Solution:**
- Check `SESSION_TIMEOUT` in AuthContext (default: 24 hours)
- Verify `session_timestamp` is being set correctly
- Check browser time/date settings

### Issue: Logout doesn't clear data
**Solution:**
- Check `clearAuthStorage()` function is calling all `localStorage.removeItem()`
- Verify no other code is re-setting localStorage values
- Try hard refresh (Ctrl+Shift+R)

---

## 🎯 Key Points

1. ✅ **All dashboard routes are protected** - No unauthorized access
2. ✅ **Role-based access control** - Users only see their allowed pages
3. ✅ **Session management** - 24-hour timeout with auto-logout
4. ✅ **Graceful redirects** - Users know why they can't access pages
5. ✅ **Return to intended page** - After login, go where you wanted
6. ✅ **Clean logout** - All session data cleared
7. ✅ **Loading states** - No flicker while checking auth
8. ✅ **Toast notifications** - User feedback for all auth actions

---

## 📋 Checklist for New Protected Pages

When adding a new protected page:

- [ ] Wrap route in `<ProtectedRoute>`
- [ ] Specify `requiredRole` prop
- [ ] Add route to appropriate layout (Parent/School/Admin)
- [ ] Add to `breadcrumbNameMap` in Breadcrumb component
- [ ] Add sidebar link in layout component
- [ ] Test access with wrong role
- [ ] Test access without login
- [ ] Test after logout

Example:
```typescript
<Route path="/parent/new-page" element={
  <ProtectedRoute requiredRole="PARENT">
    <NewPage />
  </ProtectedRoute>
} />
```

---

## 🚀 Future Enhancements

Potential improvements:
- [ ] JWT token refresh mechanism
- [ ] Remember me functionality
- [ ] Multi-factor authentication
- [ ] Session activity tracking
- [ ] Concurrent session limits
- [ ] Role-based feature flags
- [ ] Audit log for auth events


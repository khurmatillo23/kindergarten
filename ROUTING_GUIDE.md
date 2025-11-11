# Routing Architecture Guide

## ✅ Current Implementation

Your application **already implements proper nested routing** with persistent layouts! Here's how it works:

## 🏗️ Architecture Overview

### Nested Routes Structure

```
App.tsx (Routes)
├── PublicLayout (/)
│   ├── Home
│   ├── SchoolsList
│   └── SchoolDetail
├── ParentDashboardLayout (/parent)
│   ├── Dashboard (/parent/dashboard)
│   ├── Children (/parent/children)
│   └── Applications (/parent/applications)
├── SchoolDashboardLayout (/school)
│   ├── Dashboard (/school/dashboard)
│   ├── CRM (/school/admin/crm)
│   └── Applicants (/school/admin/applicants)
└── AdminLayout (/admin)
    ├── Dashboard (/admin/dashboard)
    ├── Verification (/admin/verification)
    ├── Reports (/admin/reports)
    └── Featured (/admin/featured)
```

## ✅ What's Already Working

### 1. Persistent Layouts with `<Outlet />`

All dashboard layouts properly use `<Outlet />` to render child routes:

**AdminLayout.tsx**
```tsx
<div className="min-h-screen bg-background">
  <Sidebar links={sidebarLinks} title="Admin Portal" />
  <div className="lg:ml-64">
    <Topbar title="Platform Admin" />
    <main className="p-4 md:p-6">
      <Breadcrumb />
      <div className="mt-4">
        <Outlet /> {/* Child routes render here */}
      </div>
    </main>
  </div>
</div>
```

✅ **Sidebar and Topbar stay visible** - only `<Outlet />` content changes

### 2. Active Page Highlighting

The Sidebar component uses `NavLink` with automatic active state:

```tsx
<NavLink
  to={link.to}
  className={({ isActive }) =>
    cn(
      'flex items-center gap-3 px-3 py-2.5 rounded-lg',
      isActive
        ? 'bg-primary text-primary-foreground shadow-sm'  // Active
        : 'text-muted-foreground hover:bg-accent'         // Inactive
    )
  }
>
  <Icon className="w-5 h-5" />
  <span>{link.label}</span>
</NavLink>
```

✅ **Active page is automatically highlighted**

### 3. No Hard Redirects

✅ **Zero instances of `window.location` in codebase**
✅ **All navigation uses React Router:**
  - `<Link>` components
  - `<NavLink>` components  
  - `useNavigate()` hook

### 4. Proper Protected Routes

```tsx
<Route path="/admin" element={
  <ProtectedRoute requiredRole="PLATFORM_ADMIN">
    <AdminLayout />
  </ProtectedRoute>
}>
  <Route index element={<Navigate to="/admin/dashboard" replace />} />
  <Route path="dashboard" element={<AdminDashboard />} />
  <Route path="verification" element={<AdminVerification />} />
  {/* More nested routes */}
</Route>
```

## 🚀 How It Prevents Page Reloads

### 1. **SPA Navigation**
All links use React Router's `<Link>` and `<NavLink>`, which:
- Update URL without page reload
- Only re-render changed components
- Maintain component state

### 2. **Persistent Layouts**
Layouts remain mounted while navigating between child routes:
```
/admin/dashboard → /admin/reports
└── AdminLayout stays mounted, only <Outlet /> updates
```

### 3. **React Router DOM**
Using `BrowserRouter` in `main.tsx`:
```tsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

## 📋 Navigation Best Practices

### ✅ DO: Use React Router Components

**Links:**
```tsx
import { Link } from 'react-router-dom'

// Standard link
<Link to="/parent/dashboard">Dashboard</Link>

// With Button (using asChild)
<Button asChild>
  <Link to="/parent/children">View Children</Link>
</Button>
```

**Programmatic Navigation:**
```tsx
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()

const handleClick = () => {
  navigate('/admin/reports')
}
```

### ❌ DON'T: Use Hard Redirects

```tsx
// ❌ NEVER do this - causes full page reload
window.location.href = '/admin/dashboard'
window.location.replace('/admin/dashboard')

// ❌ NEVER use regular anchor tags for internal routes
<a href="/admin/dashboard">Dashboard</a>

// ✅ ALWAYS use React Router
<Link to="/admin/dashboard">Dashboard</Link>
```

## 🎨 Adding New Routes

### Example: Adding a new Admin subpage

1. **Create the page component:**
```tsx
// src/pages/AdminSettings.tsx
export default function AdminSettings() {
  return <div>Settings Page</div>
}
```

2. **Import in App.tsx:**
```tsx
const AdminSettings = lazy(() => import('./pages/AdminSettings'))
```

3. **Add route under AdminLayout:**
```tsx
<Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
  <Route path="dashboard" element={<AdminDashboard />} />
  <Route path="settings" element={<AdminSettings />} />  {/* NEW */}
</Route>
```

4. **Add to sidebar links:**
```tsx
// AdminLayout.tsx
const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/settings', label: 'Settings', icon: Settings },  // NEW
]
```

5. **Add to breadcrumb map:**
```tsx
// Breadcrumb.tsx
const breadcrumbNameMap: Record<string, string> = {
  '/admin/settings': 'Settings',  // NEW
}
```

## 🔍 Debugging Navigation Issues

If you experience page reloads:

1. **Check browser console** for errors
2. **Verify no `<a>` tags** for internal routes
3. **Check for `window.location`** in code
4. **Ensure forms use `e.preventDefault()`**
5. **Verify Button component** uses `asChild` when wrapping Link

## 📊 Current Route Structure

### Parent Dashboard (`/parent`)
- `/parent/dashboard` - Overview
- `/parent/children` - Children management
- `/parent/applications` - Application tracking
- `/parent/applications/:id` - Application details

### School Dashboard (`/school`)
- `/school/dashboard` - Overview  
- `/school/admin/crm` - CRM system
- `/school/admin/applicants` - Applicant management
- `/school/admin/billing` - Billing

### Admin Dashboard (`/admin`)
- `/admin/dashboard` - System overview
- `/admin/verification` - School verification
- `/admin/reports` - Reports & analytics
- `/admin/featured` - Featured schools management

## 🎯 Summary

Your routing is already properly configured with:

✅ Nested routes with persistent layouts  
✅ `<Outlet />` rendering child content  
✅ Active page highlighting in sidebar  
✅ No hard redirects  
✅ React Router navigation throughout  
✅ Protected routes with role-based access  

**No changes needed** - your architecture follows React Router best practices!


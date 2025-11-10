# API Integration Guide

## ✅ Completed Setup

### 1. Environment Configuration
Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:8080
```

### 2. Installed Dependencies
- ✅ `@tanstack/react-query` - Data fetching with caching
- ✅ `react-hot-toast` - Toast notifications

### 3. Service Architecture Created
```
frontend/src/
├── api/
│   ├── base.service.ts          # Base service with error handling
│   ├── school.service.ts         # School-related endpoints
│   ├── application.service.ts    # Application management
│   ├── payment.service.ts        # Payment operations
│   ├── user.service.ts           # User/Children management
│   ├── media.service.ts          # File uploads
│   └── index.ts                  # Export all services
├── config/
│   └── api.config.ts            # API endpoints configuration
```

---

## 🔧 How to Use the New API Services

### Example 1: Fetch Schools with Loading & Error States

```typescript
import { useQuery } from '@tanstack/react-query'
import { schoolService } from '../api'
import { Skeleton } from '../components/ui/skeleton'

function SchoolsList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['schools', { page: 0, size: 12 }],
    queryFn: () => schoolService.searchSchools({ page: 0, size: 12 })
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    )
  }

  if (error) {
    return <div className="text-destructive">Error loading schools</div>
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {data?.items.map(school => (
        <div key={school.id}>{school.name}</div>
      ))}
    </div>
  )
}
```

### Example 2: Submit Application with Toast Notification

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { applicationService } from '../api'
import { Button } from '../components/ui/button'

function ApplyNowButton({ schoolId, childId }: Props) {
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: (data) => applicationService.submitApplication(data),
    onSuccess: () => {
      // Toast is shown automatically via service
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['applications'] })
    }
  })

  const handleApply = () => {
    mutation.mutate({
      school_id: schoolId,
      child_id: childId,
      child_name: 'John Doe',
      child_birthdate: '2018-01-15'
    })
  }

  return (
    <Button 
      onClick={handleApply}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? 'Submitting...' : 'Apply Now'}
    </Button>
  )
}
```

### Example 3: Approve/Reject Application

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { applicationService } from '../api'
import { Button } from '../components/ui/button'

function ApplicationActions({ applicationId }: Props) {
  const queryClient = useQueryClient()
  
  const updateMutation = useMutation({
    mutationFn: ({ status }: { status: string }) =>
      applicationService.updateApplicationStatus(applicationId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
    }
  })

  return (
    <div className="flex gap-2">
      <Button
        variant="default"
        onClick={() => updateMutation.mutate({ status: 'APPROVED' })}
        disabled={updateMutation.isPending}
      >
        Approve
      </Button>
      <Button
        variant="destructive"
        onClick={() => updateMutation.mutate({ status: 'REJECTED' })}
        disabled={updateMutation.isPending}
      >
        Reject
      </Button>
    </div>
  )
}
```

### Example 4: Upload Media File

```typescript
import { useMutation } from '@tanstack/react-query'
import { mediaService } from '../api'
import { Input } from '../components/ui/input'

function MediaUploader({ ownerId }: Props) {
  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      mediaService.uploadFile(ownerId, 'SCHOOL', file, false)
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadMutation.mutate(file)
    }
  }

  return (
    <div>
      <Input
        type="file"
        onChange={handleFileChange}
        disabled={uploadMutation.isPending}
      />
      {uploadMutation.isPending && <p>Uploading...</p>}
    </div>
  )
}
```

### Example 5: Add Payment

```typescript
import { useMutation } from '@tanstack/react-query'
import { paymentService } from '../api'
import { Button } from '../components/ui/button'

function PaymentForm({ schoolId, planId }: Props) {
  const paymentMutation = useMutation({
    mutationFn: (data) => paymentService.createPayment(data)
  })

  const handlePayment = () => {
    paymentMutation.mutate({
      school_id: schoolId,
      plan_id: planId,
      amount: 99.99,
      currency: 'USD',
      payment_method: 'CARD'
    })
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={paymentMutation.isPending}
    >
      {paymentMutation.isPending ? 'Processing...' : 'Pay Now'}
    </Button>
  )
}
```

---

## 📋 API Endpoints Verification

### ✅ Schools
- `GET /schools` → `schoolService.searchSchools(params)`
- `GET /schools/{id}` → `schoolService.getSchoolById(id)`
- `GET /schools/{id}/programs` → `schoolService.getSchoolPrograms(id)`
- `PUT /schools/{id}/featured` → `schoolService.setFeatured(id, featured)`

### ✅ Applications
- `POST /applications` → `applicationService.submitApplication(payload)`
- `GET /applications/mine` → `applicationService.getMyApplications()`
- `GET /applications/{id}` → `applicationService.getApplicationById(id)`
- `GET /applications/school/{schoolId}` → `applicationService.getSchoolApplications(schoolId)`
- `PUT /applications/{id}/status` → `applicationService.updateApplicationStatus(id, payload)`
- `POST /applications/{id}/documents` → `applicationService.uploadDocuments(id, docs)`

### ✅ Payments
- `GET /payments/plans` → `paymentService.getPlans()`
- `POST /payments` → `paymentService.createPayment(payload)`
- `GET /payments/school/{schoolId}` → `paymentService.getSchoolPayments(schoolId)`

### ✅ Children/Users
- `POST /auth/login` → `userService.login(payload)`
- `GET /children` → `userService.getChildren(parentId)`
- `POST /children` → `userService.createChild(payload)`
- `PUT /children/{id}` → `userService.updateChild(id, payload)`
- `DELETE /children/{id}` → `userService.deleteChild(id)`

### ✅ Media
- `POST /media/upload` → `mediaService.uploadFile(ownerId, ownerType, file)`
- `GET /media` → `mediaService.getMediaFiles(ownerId, ownerType)`

---

## 🎨 Features Included

### ✅ Automatic Features
1. **Error Handling**
   - Network errors show toast: "Network error. Please check your connection."
   - Server errors show toast with API error message
   - Errors logged to console for debugging

2. **Loading States**
   - Use `isPending` or `isLoading` from mutations/queries
   - Show spinners, skeletons, or disable buttons

3. **Success Messages**
   - Toast notifications show automatically
   - Customizable per service method

4. **Auth Headers**
   - Automatic injection of `X-User-Id` and `X-User-Role`
   - Bearer token support for `Authorization` header

5. **Caching & Revalidation**
   - React Query caches responses for 5 minutes
   - Manual invalidation via `queryClient.invalidateQueries()`
   - Automatic refetch on mutations

---

## 🔄 Migration Checklist

### For Each Page:
- [ ] Replace `import { api } from '../lib/api'` with `import { xxxService } from '../api'`
- [ ] Replace `axios.get/post/put/delete` with service methods
- [ ] Wrap API calls in `useQuery` for GET requests
- [ ] Wrap API calls in `useMutation` for POST/PUT/DELETE requests
- [ ] Add loading states using `isLoading` or `isPending`
- [ ] Remove manual error handling (handled by base service)
- [ ] Use `Skeleton` component for loading UI
- [ ] Invalidate queries after mutations using `queryClient.invalidateQueries()`

### Example Migration:

**Before:**
```typescript
const [data, setData] = useState([])
const [loading, setLoading] = useState(true)

useEffect(() => {
  api.get('/schools')
    .then(res => setData(res.data.data))
    .catch(err => console.error(err))
    .finally(() => setLoading(false))
}, [])
```

**After:**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['schools'],
  queryFn: () => schoolService.searchSchools({})
})
```

---

## 🚀 Benefits

1. **Type Safety** - Full TypeScript support with interfaces
2. **Centralized Logic** - All API logic in one place
3. **Easy Testing** - Mock services instead of axios
4. **Better UX** - Automatic loading, error, and success states
5. **Caching** - React Query handles caching automatically
6. **Code Reuse** - No duplicate API calls across components

---

## 📝 Notes

- Toast notifications appear in top-right corner
- Default toast duration: 4 seconds
- Error toasts last 5 seconds
- Success toasts last 3 seconds
- All services extend `BaseService` for consistent behavior
- Environment variable `VITE_API_URL` must be set in `.env`

---

## 🐛 Troubleshooting

### Toast not showing
- Check that `<Toaster />` is in `main.tsx`
- Import toast from `react-hot-toast`

### API calls failing
- Verify `.env` file exists with `VITE_API_URL`
- Check network tab for actual request URL
- Verify backend is running on port 8080

### TypeScript errors
- Run `npm install` to ensure all types are installed
- Check service method signatures match interfaces

### Caching issues
- Use `queryClient.invalidateQueries()` after mutations
- Or set `staleTime: 0` in query options for always fresh data


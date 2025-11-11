import toast from 'react-hot-toast'

// Toast configuration with consistent styling
const toastConfig = {
  duration: 4000,
  position: 'top-right' as const,
  style: {
    borderRadius: '12px',
    padding: '16px',
    fontSize: '14px',
    fontWeight: '500',
  },
}

// Success toast
export const showSuccess = (message: string) => {
  toast.success(message, {
    ...toastConfig,
    style: {
      ...toastConfig.style,
      background: '#22C55E',
      color: '#fff',
    },
    iconTheme: {
      primary: '#fff',
      secondary: '#22C55E',
    },
  })
}

// Error toast
export const showError = (message: string) => {
  toast.error(message, {
    ...toastConfig,
    style: {
      ...toastConfig.style,
      background: '#EF4444',
      color: '#fff',
    },
    iconTheme: {
      primary: '#fff',
      secondary: '#EF4444',
    },
  })
}

// Info toast
export const showInfo = (message: string) => {
  toast(message, {
    ...toastConfig,
    style: {
      ...toastConfig.style,
      background: '#2563EB',
      color: '#fff',
    },
    icon: 'ℹ️',
  })
}

// Warning toast
export const showWarning = (message: string) => {
  toast(message, {
    ...toastConfig,
    style: {
      ...toastConfig.style,
      background: '#FACC15',
      color: '#1F2937',
    },
    icon: '⚠️',
  })
}

// Loading toast (returns id for dismissing later)
export const showLoading = (message: string) => {
  return toast.loading(message, {
    ...toastConfig,
    style: {
      ...toastConfig.style,
      background: '#F9FAFB',
      color: '#1F2937',
    },
  })
}

// Dismiss a specific toast
export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId)
}

// Promise-based toast for async operations
export const showPromiseToast = <T,>(
  promise: Promise<T>,
  messages: {
    loading: string
    success: string
    error: string
  }
) => {
  return toast.promise(
    promise,
    {
      loading: messages.loading,
      success: messages.success,
      error: messages.error,
    },
    {
      ...toastConfig,
      success: {
        style: {
          ...toastConfig.style,
          background: '#22C55E',
          color: '#fff',
        },
      },
      error: {
        style: {
          ...toastConfig.style,
          background: '#EF4444',
          color: '#fff',
        },
      },
      loading: {
        style: {
          ...toastConfig.style,
          background: '#F9FAFB',
          color: '#1F2937',
        },
      },
    }
  )
}




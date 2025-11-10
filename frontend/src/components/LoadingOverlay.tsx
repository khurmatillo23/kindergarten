import { Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface LoadingOverlayProps {
  isLoading: boolean
  message?: string
  fullScreen?: boolean
}

export default function LoadingOverlay({ 
  isLoading, 
  message = 'Loading...', 
  fullScreen = true 
}: LoadingOverlayProps) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`
            ${fullScreen ? 'fixed inset-0' : 'absolute inset-0'}
            bg-background/80 backdrop-blur-sm
            flex items-center justify-center
            z-50
          `}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-card border border-border rounded-lg shadow-lg p-8 flex flex-col items-center gap-4 min-w-[200px]"
          >
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">{message}</p>
              <p className="text-sm text-muted-foreground mt-1">Please wait...</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Simpler inline version for cards/sections
export function LoadingSpinner({ 
  size = 'md', 
  text 
}: { 
  size?: 'sm' | 'md' | 'lg'
  text?: string 
}) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3">
      <Loader2 className={`${sizes[size]} text-primary animate-spin`} />
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
    </div>
  )
}

// Skeleton loader for content
export function ContentSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-muted rounded"
          style={{ width: `${100 - i * 10}%` }}
        />
      ))}
    </div>
  )
}


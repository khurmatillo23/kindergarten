import * as React from "react"
import { cn } from "../../lib/utils"

interface ShimmerProps {
  className?: string
}

export function Shimmer({ className }: ShimmerProps) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </div>
  )
}

interface ImageWithShimmerProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: React.ReactNode
  aspectRatio?: "square" | "video" | "portrait"
}

export function ImageWithShimmer({ 
  src, 
  alt = "", 
  className,
  fallback,
  aspectRatio = "square",
  ...props 
}: ImageWithShimmerProps) {
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState(false)

  const aspectClasses = {
    square: "aspect-square",
    video: "aspect-video",
    portrait: "aspect-[3/4]"
  }

  return (
    <div className={cn("relative overflow-hidden rounded-lg", aspectClasses[aspectRatio], className)}>
      {isLoading && !error && (
        <Shimmer className="absolute inset-0" />
      )}
      
      {error && fallback ? (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          {fallback}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          className={cn(
            "h-full w-full object-cover transition-opacity duration-300",
            isLoading ? "opacity-0" : "opacity-100"
          )}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false)
            setError(true)
          }}
          {...props}
        />
      )}
    </div>
  )
}

// Add shimmer animation to global CSS
export const shimmerStyles = `
@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}
`


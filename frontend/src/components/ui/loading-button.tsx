import { forwardRef, useState, MouseEvent } from 'react'
import { Button, ButtonProps } from './button'
import { showPromiseToast } from '../../lib/toast'

interface LoadingButtonProps extends ButtonProps {
  /**
   * Async function to execute on click
   */
  onClickAsync?: () => Promise<void>
  
  /**
   * Success message to show in toast
   */
  successMessage?: string
  
  /**
   * Error message to show in toast
   */
  errorMessage?: string
  
  /**
   * Loading message to show in toast
   */
  loadingMessage?: string
}

/**
 * LoadingButton - A Button component with built-in loading state and toast notifications
 * 
 * Usage:
 * ```tsx
 * <LoadingButton
 *   onClickAsync={async () => { await api.save() }}
 *   successMessage="Saved successfully!"
 *   errorMessage="Failed to save"
 *   loadingMessage="Saving..."
 * >
 *   Save Changes
 * </LoadingButton>
 * ```
 */
export const LoadingButton = forwardRef<HTMLButtonElement, LoadingButtonProps>(
  ({ 
    onClickAsync, 
    successMessage = 'Action completed successfully!',
    errorMessage = 'Action failed. Please try again.',
    loadingMessage = 'Processing...',
    onClick,
    children,
    ...props 
  }, ref) => {
    const [isLoading, setIsLoading] = useState(false)

    const handleClick = async (e: MouseEvent<HTMLButtonElement>) => {
      if (onClick) {
        onClick(e)
      }

      if (onClickAsync) {
        setIsLoading(true)
        
        try {
          await showPromiseToast(
            onClickAsync(),
            {
              loading: loadingMessage,
              success: successMessage,
              error: errorMessage,
            }
          )
        } catch (error) {
          // Error already handled by toast
          console.error('LoadingButton error:', error)
        } finally {
          setIsLoading(false)
        }
      }
    }

    return (
      <Button
        ref={ref}
        loading={isLoading}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Button>
    )
  }
)

LoadingButton.displayName = 'LoadingButton'

/**
 * Example usage in a component:
 * 
 * ```tsx
 * import { LoadingButton } from '@/components/ui/loading-button'
 * 
 * function MyForm() {
 *   const handleSave = async () => {
 *     await new Promise(resolve => setTimeout(resolve, 2000))
 *     // Your API call here
 *   }
 * 
 *   return (
 *     <LoadingButton
 *       onClickAsync={handleSave}
 *       successMessage="Form saved successfully!"
 *       errorMessage="Failed to save form"
 *       loadingMessage="Saving form..."
 *       variant="default"
 *     >
 *       Save Form
 *     </LoadingButton>
 *   )
 * }
 * ```
 */




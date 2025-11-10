import { useEffect } from 'react'

const APP_NAME = 'EduConnect'
const SEPARATOR = ' • '

/**
 * Custom hook to set page title dynamically
 * @param title - Page title (without app name)
 * @example usePageTitle('Parent Dashboard')
 */
export function usePageTitle(title?: string) {
  useEffect(() => {
    if (title) {
      document.title = `${title}${SEPARATOR}${APP_NAME}`
    } else {
      document.title = APP_NAME
    }
    
    return () => {
      document.title = APP_NAME
    }
  }, [title])
}

/**
 * Set page meta description
 */
export function usePageDescription(description: string) {
  useEffect(() => {
    let metaDescription = document.querySelector('meta[name="description"]')
    
    if (!metaDescription) {
      metaDescription = document.createElement('meta')
      metaDescription.setAttribute('name', 'description')
      document.head.appendChild(metaDescription)
    }
    
    metaDescription.setAttribute('content', description)
  }, [description])
}

/**
 * Combined hook for title and description
 */
export function usePageMeta(title?: string, description?: string) {
  usePageTitle(title)
  if (description) {
    usePageDescription(description)
  }
}


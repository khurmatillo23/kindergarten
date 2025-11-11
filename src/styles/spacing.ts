/**
 * Consistent Spacing System
 * Based on Tailwind's spacing scale
 */

export const spacing = {
  // Padding classes
  padding: {
    page: 'p-4 md:p-6 lg:p-8',           // Main page padding
    section: 'p-6',                        // Section padding
    card: 'p-4 md:p-6',                    // Card padding
    cardCompact: 'p-3 md:p-4',            // Compact card
    cardLarge: 'p-6 md:p-8',              // Large card
    modal: 'p-6',                          // Modal content
    button: 'px-4 py-2',                   // Button padding
    input: 'px-3 py-2',                    // Input padding
  },

  // Gap classes
  gap: {
    xs: 'gap-2',                           // 8px
    sm: 'gap-3',                           // 12px
    md: 'gap-4',                           // 16px
    lg: 'gap-6',                           // 24px
    xl: 'gap-8',                           // 32px
  },

  // Margin classes
  margin: {
    sectionBottom: 'mb-6 md:mb-8',        // Between sections
    titleBottom: 'mb-4',                   // Below titles
    elementBottom: 'mb-3',                 // Between elements
    cardBottom: 'mb-4',                    // Between cards
  },

  // Grid classes
  grid: {
    cols1: 'grid grid-cols-1',
    cols2: 'grid grid-cols-1 md:grid-cols-2',
    cols3: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    cols4: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    auto: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  },

  // Container classes
  container: {
    page: 'max-w-7xl mx-auto',            // Page container
    content: 'max-w-4xl mx-auto',         // Content container
    narrow: 'max-w-2xl mx-auto',          // Narrow container
    wide: 'max-w-screen-2xl mx-auto',     // Wide container
  },
} as const

// Export common combinations
export const layouts = {
  page: `${spacing.container.page} ${spacing.padding.page}`,
  section: `${spacing.margin.sectionBottom}`,
  cardGrid: `${spacing.grid.cols3} ${spacing.gap.md}`,
  statsGrid: `${spacing.grid.cols4} ${spacing.gap.md}`,
  formGrid: `${spacing.grid.cols2} ${spacing.gap.md}`,
}

// Helper function to combine spacing classes
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}


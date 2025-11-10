import { cn } from '../../lib/utils'

type Status = 'PENDING' | 'APPROVED' | 'REJECTED' | 'WAITLISTED' | 'COMPLETED' | 'FAILED' | 'ACTIVE' | 'INACTIVE'

interface StatusBadgeProps {
  status: Status
  size?: 'sm' | 'md' | 'lg'
}

const statusConfig: Record<Status, { label: string; color: string }> = {
  PENDING: {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  },
  APPROVED: {
    label: 'Approved',
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-800 border-red-200',
  },
  WAITLISTED: {
    label: 'Waitlisted',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  COMPLETED: {
    label: 'Completed',
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  FAILED: {
    label: 'Failed',
    color: 'bg-red-100 text-red-800 border-red-200',
  },
  ACTIVE: {
    label: 'Active',
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  INACTIVE: {
    label: 'Inactive',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
  },
}

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
  lg: 'text-base px-3 py-1.5',
}

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border',
        config.color,
        sizeClasses[size]
      )}
    >
      {config.label}
    </span>
  )
}


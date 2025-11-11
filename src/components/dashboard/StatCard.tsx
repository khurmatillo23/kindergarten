import { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { cn } from '../../lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red'
  loading?: boolean
}

const colorClasses = {
  blue: 'text-blue-600',
  green: 'text-green-600',
  orange: 'text-orange-600',
  purple: 'text-purple-600',
  red: 'text-red-600',
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  color = 'blue',
  loading = false,
}: StatCardProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className="h-4 w-4 animate-pulse bg-muted rounded" />
        </CardHeader>
        <CardContent>
          <div className="h-8 w-24 animate-pulse bg-muted rounded mb-2" />
          {description && <div className="h-4 w-32 animate-pulse bg-muted rounded" />}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer border-l-4 border-l-transparent hover:border-l-[#2563EB]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="p-2 rounded-full bg-gradient-to-br from-[#2563EB]/10 to-[#2563EB]/5 transition-transform duration-200 hover:scale-110">
          <Icon className={cn('h-4 w-4', colorClasses[color])} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-[#1F2937]">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs mt-2 font-medium',
              trend.isPositive ? 'text-[#22C55E]' : 'text-red-600'
            )}
          >
            <span className="text-base">{trend.isPositive ? '↑' : '↓'}</span>
            <span>{Math.abs(trend.value)}%</span>
            <span className="text-muted-foreground font-normal">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}


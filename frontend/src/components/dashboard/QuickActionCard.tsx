import { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '../ui/card'
import { cn } from '../../lib/utils'

interface QuickActionCardProps {
  title: string
  description: string
  icon: LucideIcon
  onClick: () => void
  color?: 'blue' | 'green' | 'purple' | 'orange'
}

const colorClasses = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  purple: 'bg-purple-50 text-purple-600',
  orange: 'bg-orange-50 text-orange-600',
}

export default function QuickActionCard({
  title,
  description,
  icon: Icon,
  onClick,
  color = 'blue',
}: QuickActionCardProps) {
  return (
    <Card 
      className="glass-card hover:shadow-glass-lg hover:-translate-y-2 transition-all duration-300 cursor-pointer group border-0 relative overflow-hidden" 
      onClick={onClick}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500" />
      <CardContent className="p-6 relative z-10">
        <div className="flex items-start gap-4">
          <div className={cn('p-3 rounded-xl transition-all duration-200 group-hover:scale-110 group-hover:rotate-3', colorClasses[color])}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-1 text-[#1F2937] group-hover:text-[#2563EB] transition-colors">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


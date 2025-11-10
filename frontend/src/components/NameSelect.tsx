import { useEffect, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { NameIdPair } from '../api/lookup.service'
import { Skeleton } from './ui/skeleton'

interface NameSelectProps {
  items: NameIdPair[]
  value?: string
  onValueChange: (id: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function NameSelect({ items, value, onValueChange, placeholder, className, disabled }: NameSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder || 'Select...'} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

interface AsyncNameSelectProps {
  fetchItems: () => Promise<NameIdPair[]>
  value?: string
  onValueChange: (id: string, name: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function AsyncNameSelect({ fetchItems, value, onValueChange, placeholder, className, disabled }: AsyncNameSelectProps) {
  const [items, setItems] = useState<NameIdPair[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchItems()
      .then(setItems)
      .catch(console.error)
      .finally(() => setIsLoading(false))
  }, [fetchItems])

  if (isLoading) {
    return <Skeleton className={`h-10 w-full ${className || ''}`} />
  }

  return (
    <NameSelect
      items={items}
      value={value}
      onValueChange={(id) => {
        const item = items.find(i => i.id === id)
        onValueChange(id, item?.name || id)
      }}
      placeholder={placeholder}
      className={className}
      disabled={disabled}
    />
  )
}


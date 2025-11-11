import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { userService } from '../../api'

interface Child {
  id?: string
  parentId: string
  name: string
  birthdate: string
  gender?: string
  educationStage?: string
  interests?: string[]
}

interface ChildModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parentId: string
  child?: Child | null
}

export default function ChildModal({ open, onOpenChange, parentId, child }: ChildModalProps) {
  const queryClient = useQueryClient()
  const isEdit = !!child

  const [formData, setFormData] = useState({
    name: '',
    birthdate: '',
    gender: '',
    educationStage: '',
    interests: '',
  })

  useEffect(() => {
    if (child) {
      setFormData({
        name: child.name || '',
        birthdate: child.birthdate || '',
        gender: child.gender || '',
        educationStage: child.educationStage || '',
        interests: child.interests?.join(', ') || '',
      })
    } else {
      setFormData({
        name: '',
        birthdate: '',
        gender: '',
        educationStage: '',
        interests: '',
      })
    }
  }, [child, open])

  const createMutation = useMutation({
    mutationFn: (data: any) => userService.createChild(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] })
      toast.success('Child added successfully!')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to add child')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: any) => userService.updateChild(child!.id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] })
      toast.success('Child updated successfully!')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update child')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const interests = formData.interests
      ? formData.interests.split(',').map(i => i.trim()).filter(Boolean)
      : []

    const data = {
      parent_id: parentId,
      name: formData.name,
      birthdate: formData.birthdate,
      gender: formData.gender || undefined,
      education_stage: formData.educationStage || undefined,
      interests: interests.length > 0 ? interests : undefined,
    }

    if (isEdit) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data)
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Child' : 'Add New Child'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update your child\'s information' : 'Add a new child to your profile'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter child's name"
              required
            />
          </div>

          <div>
            <label htmlFor="birthdate" className="block text-sm font-medium mb-2">
              Birthdate <span className="text-red-500">*</span>
            </label>
            <Input
              id="birthdate"
              type="date"
              value={formData.birthdate}
              onChange={(e) => setFormData({ ...formData, birthdate: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="gender" className="block text-sm font-medium mb-2">
                Gender
              </label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-2 border border-input bg-background rounded-md"
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="educationStage" className="block text-sm font-medium mb-2">
                Education Stage
              </label>
              <select
                id="educationStage"
                value={formData.educationStage}
                onChange={(e) => setFormData({ ...formData, educationStage: e.target.value })}
                className="w-full px-3 py-2 border border-input bg-background rounded-md"
              >
                <option value="">Select</option>
                <option value="Preschool">Preschool</option>
                <option value="Kindergarten">Kindergarten</option>
                <option value="Primary">Primary</option>
                <option value="Secondary">Secondary</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="interests" className="block text-sm font-medium mb-2">
              Interests
            </label>
            <Input
              id="interests"
              value={formData.interests}
              onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
              placeholder="e.g., Art, Music, Sports (comma separated)"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Separate multiple interests with commas
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving...' : isEdit ? 'Update' : 'Add Child'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}


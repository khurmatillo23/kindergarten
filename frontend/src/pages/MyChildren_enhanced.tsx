import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus, Baby, Edit, Trash2, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import { useAuth } from '../contexts/AuthContext'
import { userService } from '../api'
import ChildModal from '../components/modals/ChildModal'
import ConfirmDialog from '../components/ConfirmDialog'
import AnimatedCard from '../components/AnimatedCard'
import PageTransition from '../components/PageTransition'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MyChildren() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const parentId = user?.id || ''

  const [childModal, setChildModal] = useState<{
    open: boolean
    child: any | null
  }>({ open: false, child: null })

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    childId: string
    childName: string
  }>({ open: false, childId: '', childName: '' })

  // Fetch children
  const { data: children, isLoading } = useQuery({
    queryKey: ['children', parentId],
    queryFn: () => userService.getChildren(parentId),
    enabled: !!parentId,
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (childId: string) => userService.deleteChild(childId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] })
      toast.success('Child profile deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete child profile')
    },
  })

  const handleEdit = (child: any) => {
    setChildModal({ open: true, child })
  }

  const handleDeleteClick = (childId: string, childName: string) => {
    setDeleteDialog({ open: true, childId, childName })
  }

  const handleConfirmDelete = () => {
    deleteMutation.mutate(deleteDialog.childId)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const calculateAge = (birthdate: string) => {
    const today = new Date()
    const birth = new Date(birthdate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  if (isLoading) {
    return (
      <PageTransition>
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner text="Loading children..." />
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Children</h1>
            <p className="text-muted-foreground mt-2">
              Manage your children's profiles and track their progress
            </p>
          </div>
          <Button
            onClick={() => setChildModal({ open: true, child: null })}
            className="hover:scale-105 transition-transform"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Child
          </Button>
        </div>

        {/* Children Grid */}
        {children && children.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {children.map((child, index) => (
              <AnimatedCard key={child.id} delay={index * 0.1}>
                <Card className="h-full hover:shadow-xl transition-all duration-300 group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {getInitials(child.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-lg">{child.name}</CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {calculateAge(child.birthdate)} years old
                          </p>
                        </div>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(child)}
                          className="h-8 w-8 hover:scale-110 transition-transform"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClick(child.id, child.name)}
                          className="h-8 w-8 text-destructive hover:scale-110 transition-transform"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Birthdate */}
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Born:</span>
                      <span className="font-medium">
                        {new Date(child.birthdate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {/* Gender */}
                    {child.gender && (
                      <div className="flex items-center gap-2 text-sm">
                        <Baby className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Gender:</span>
                        <span className="font-medium">{child.gender}</span>
                      </div>
                    )}

                    {/* Education Stage */}
                    {child.educationStage && (
                      <div className="p-3 bg-accent rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">Education Stage</p>
                        <p className="font-semibold">{child.educationStage}</p>
                      </div>
                    )}

                    {/* Interests */}
                    {child.interests && child.interests.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Interests</p>
                        <div className="flex flex-wrap gap-2">
                          {child.interests.map((interest: string, idx: number) => (
                            <span
                              key={idx}
                              className="text-xs px-3 py-1 bg-primary/10 text-primary rounded-full font-medium"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </AnimatedCard>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Baby className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No children profiles yet</h3>
              <p className="text-muted-foreground mb-6 text-center max-w-md">
                Add your first child's profile to start tracking their education journey
              </p>
              <Button
                onClick={() => setChildModal({ open: true, child: null })}
                className="hover:scale-105 transition-transform"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Child
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Child Modal */}
        <ChildModal
          open={childModal.open}
          onOpenChange={(open) => setChildModal({ open, child: null })}
          parentId={parentId}
          child={childModal.child}
        />

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={deleteDialog.open}
          onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
          title="Delete Child Profile"
          description={`Are you sure you want to delete ${deleteDialog.childName}'s profile? This action cannot be undone.`}
          confirmText="Delete"
          variant="destructive"
          onConfirm={handleConfirmDelete}
        />
      </div>
    </PageTransition>
  )
}


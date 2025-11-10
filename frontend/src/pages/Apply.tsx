import React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { submitApplication } from '../lib/api'
import { schoolService } from '../api/school.service'
import { AsyncNameSelect } from '../components/NameSelect'
import MediaUploader from '../components/MediaUploader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Button } from '../components/ui/button'
import { Skeleton } from '../components/ui/skeleton'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function Apply() {
  const [search] = useSearchParams()
  const schoolId = search.get('schoolId') || ''
  const programId = search.get('programId') || ''
  const navigate = useNavigate()

  const [childName, setChildName] = React.useState('')
  const [childBirthdate, setChildBirthdate] = React.useState('')
  const [selectedProgramId, setSelectedProgramId] = React.useState(programId)
  const [notes, setNotes] = React.useState('')
  const [docs, setDocs] = React.useState<{ file_url: string; type?: string }[]>([])
  const [loading, setLoading] = React.useState(false)
  const [msg, setMsg] = React.useState<string | null>(null)
  const [err, setErr] = React.useState<string | null>(null)

  // Update selected program when URL programId changes
  React.useEffect(() => {
    if (programId) {
      setSelectedProgramId(programId)
    }
  }, [programId])

  // Fetch school details
  const { data: schoolDetails, isLoading: schoolLoading } = useQuery({
    queryKey: ['school-details', schoolId],
    queryFn: () => schoolService.getPublicSchoolDetails(schoolId),
    enabled: !!schoolId
  })

  // Fetch programs for the selected school
  const { data: programsData, isLoading: programsLoading } = useQuery({
    queryKey: ['school-programs', schoolId],
    queryFn: () => schoolService.getPublicSchoolPrograms(schoolId, 0, 100),
    enabled: !!schoolId
  })

  function fakeUpload(file: File): Promise<string> {
    return new Promise((resolve) => setTimeout(() => resolve(`https://files.local/${encodeURIComponent(file.name)}`), 500))
  }

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setErr(null)
    const file = e.target.files[0]
    const url = await fakeUpload(file)
    setDocs(prev => [...prev, { file_url: url, type: 'OTHER' }])
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setMsg(null)
    if (!schoolId || !selectedProgramId || !childName || !childBirthdate) {
      setErr('Please fill all required fields including school and program selection')
      return
    }
    setLoading(true)
    try {
      await submitApplication({
        school_id: schoolId,
        program_id: selectedProgramId,
        child_name: childName,
        child_birthdate: childBirthdate,
        notes: notes || undefined,
        documents: docs
      })
      setMsg('Application submitted successfully')
      setTimeout(() => navigate('/parent/applications'), 800)
    } catch (e: any) {
      setErr(e.message || 'Failed to submit application')
    } finally {
      setLoading(false)
    }
  }

  if (!schoolId) {
    return (
      <AnimatedPage>
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-gray-600 mb-4">No school selected</p>
              <Button onClick={() => navigate('/schools')}>Browse Schools</Button>
            </CardContent>
          </Card>
        </div>
      </AnimatedPage>
    )
  }

  const programs = programsData?.items || []

  return (
    <>
      <PageHead title="Apply to School" description="Submit application for your child" />
      <AnimatedPage>
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Apply to School</CardTitle>
              <CardDescription>
                Submit an application for your child
              </CardDescription>
            </CardHeader>
            <CardContent>
              {schoolLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label className="text-xs text-gray-500">School</Label>
                    <div className="font-semibold text-lg">{schoolDetails?.name || 'Loading...'}</div>
                    {schoolDetails?.address && (
                      <div className="text-sm text-gray-600 mt-1">{schoolDetails.address}</div>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="program">Program *</Label>
                  {programsLoading ? (
                    <Skeleton className="h-10 w-full mt-1" />
                  ) : programs.length > 0 ? (
                    <AsyncNameSelect
                      fetchItems={async () =>
                        programs.map((p) => ({
                          id: p.id,
                          name: p.name || `Program ${p.id.substring(0, 8)}`
                        }))
                      }
                      value={selectedProgramId}
                      onValueChange={(id) => setSelectedProgramId(id)}
                      placeholder="Select a program from this school"
                      className="mt-1"
                    />
                  ) : (
                    <div className="mt-1 text-sm text-gray-500 p-3 bg-yellow-50 border border-yellow-200 rounded">
                      No programs available for this school yet. Please contact the school for more information.
                    </div>
                  )}
                </div>
                
                {selectedProgramId && programs.length > 0 && (
                  <div className="text-sm text-gray-600 p-3 bg-blue-50 border border-blue-200 rounded">
                    Selected: <span className="font-medium">
                      {programs.find(p => p.id === selectedProgramId)?.name || 'Program'}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="childName">Child Name *</Label>
                    <Input
                      id="childName"
                      value={childName}
                      onChange={e => setChildName(e.target.value)}
                      className="mt-1"
                      required
                      placeholder="Enter child's full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="childBirthdate">Child Birthdate *</Label>
                    <Input
                      id="childBirthdate"
                      type="date"
                      value={childBirthdate}
                      onChange={e => setChildBirthdate(e.target.value)}
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="mt-1"
                    rows={3}
                    placeholder="Any additional information..."
                  />
                </div>

                <div>
                  <Label>Documents</Label>
                  <div className="mt-2">
                    <input type="file" onChange={onFileChange} className="text-sm" />
                  </div>
                  <div className="mt-3">
                    <MediaUploader
                      ownerId={selectedProgramId || schoolId}
                      ownerType="APPLICATION"
                      onUploadComplete={(mediaId) => {
                        // Documents will be handled separately
                        console.log('Media uploaded:', mediaId)
                      }}
                    />
                  </div>
                  {docs.length > 0 && (
                    <div className="mt-2 text-sm text-gray-600">
                      Uploaded: {docs.length} document(s)
                    </div>
                  )}
                </div>

                {err && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                    {err}
                  </div>
                )}
                {msg && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
                    {msg}
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || !selectedProgramId || !childName || !childBirthdate}
                  >
                    {loading ? 'Submitting…' : 'Submit Application'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </AnimatedPage>
    </>
  )
}



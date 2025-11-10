import { useState, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Upload, X, MapPin, Save } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { tourService, CreateTourRequest } from '../api/tour.service'
import { mediaService } from '../api/media.service'
import { showSuccess, showError } from '../lib/toast'

interface TourUploaderProps {
  schoolId: string
  onComplete?: () => void
}

export default function TourUploader({ schoolId, onComplete }: TourUploaderProps) {
  const [nodes, setNodes] = useState<Array<{
    id: string
    imageUrl: string
    title: string
    description: string
    displayOrder: number
    hotspots: Array<{
      id: string
      targetNodeId?: string
      x: number
      y: number
      description: string
      label: string
    }>
    file?: File
  }>>([])
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadNodeMutation = useMutation({
    mutationFn: async (file: File) => {
      return await mediaService.uploadFile(schoolId, 'SCHOOL', file, false)
    }
  })

  const createTourMutation = useMutation({
    mutationFn: (request: CreateTourRequest) => tourService.createTour(schoolId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tour', schoolId] })
      showSuccess('360 tour created successfully!')
      if (onComplete) {
        onComplete()
      }
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to create tour')
    }
  })

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showError('Please select an image file')
      return
    }

    try {
      const media = await uploadNodeMutation.mutateAsync(file)
      const newNode = {
        id: `temp-${Date.now()}`,
        imageUrl: media.fileUrl,
        title: '',
        description: '',
        displayOrder: nodes.length,
        hotspots: [],
        file
      }
      setNodes([...nodes, newNode])
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error: any) {
      showError(error.message || 'Failed to upload image')
    }
  }

  const removeNode = (nodeId: string) => {
    setNodes(nodes.filter(n => n.id !== nodeId).map((n, idx) => ({ ...n, displayOrder: idx })))
  }

  const updateNode = (nodeId: string, updates: Partial<typeof nodes[0]>) => {
    setNodes(nodes.map(n => n.id === nodeId ? { ...n, ...updates } : n))
  }

  const addHotspot = (nodeId: string, x: number, y: number) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return

    const newHotspot = {
      id: `hotspot-${Date.now()}`,
      x,
      y,
      description: '',
      label: 'Hotspot'
    }

    updateNode(nodeId, {
      hotspots: [...node.hotspots, newHotspot]
    })
  }

  const removeHotspot = (nodeId: string, hotspotId: string) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return

    updateNode(nodeId, {
      hotspots: node.hotspots.filter(h => h.id !== hotspotId)
    })
  }

  const updateHotspot = (nodeId: string, hotspotId: string, updates: Partial<typeof nodes[0]['hotspots'][0]>) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return

    updateNode(nodeId, {
      hotspots: node.hotspots.map(h => h.id === hotspotId ? { ...h, ...updates } : h)
    })
  }

  const handleSave = () => {
    if (nodes.length === 0) {
      showError('Please add at least one node to the tour')
      return
    }

    const request: CreateTourRequest = {
      nodes: nodes.map(node => ({
        imageUrl: node.imageUrl,
        title: node.title || undefined,
        description: node.description || undefined,
        displayOrder: node.displayOrder,
        hotspots: node.hotspots.map(h => ({
          targetNodeId: h.targetNodeId || undefined,
          x: h.x,
          y: h.y,
          description: h.description || undefined,
          label: h.label || undefined
        }))
      }))
    }

    createTourMutation.mutate(request)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">360 Tour Nodes</h3>
          <p className="text-sm text-muted-foreground">Upload panoramic images and define hotspots</p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="tour-upload"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadNodeMutation.isPending}
            size="sm"
          >
            <Upload className="h-4 w-4 mr-2" />
            {uploadNodeMutation.isPending ? 'Uploading...' : 'Add Node'}
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {nodes.map((node, idx) => (
          <Card key={node.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Node {idx + 1}</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeNode(node.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={node.title}
                    onChange={(e) => updateNode(node.id, { title: e.target.value })}
                    placeholder="e.g., Main Entrance"
                  />
                </div>
                <div>
                  <Label>Display Order</Label>
                  <Input
                    type="number"
                    value={node.displayOrder}
                    onChange={(e) => updateNode(node.id, { displayOrder: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={node.description}
                  onChange={(e) => updateNode(node.id, { description: e.target.value })}
                  placeholder="Description of this location"
                  rows={2}
                />
              </div>
              <div>
                <img src={node.imageUrl} alt={node.title || 'Node'} className="w-full h-48 object-cover rounded" />
              </div>

              {/* Hotspots */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Hotspots</Label>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      // Simple hotspot creation - in real app, user would click on image
                      const x = Math.random() * Math.PI * 2 - Math.PI // Random longitude
                      const y = (Math.random() - 0.5) * Math.PI // Random latitude
                      addHotspot(node.id, x, y)
                    }}
                  >
                    <MapPin className="h-4 w-4 mr-1" />
                    Add Hotspot
                  </Button>
                </div>
                {node.hotspots.map((hotspot) => (
                  <div key={hotspot.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded mb-2">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Label"
                        value={hotspot.label}
                        onChange={(e) => updateHotspot(node.id, hotspot.id, { label: e.target.value })}
                        size={20}
                      />
                      <Input
                        placeholder="Description"
                        value={hotspot.description}
                        onChange={(e) => updateHotspot(node.id, hotspot.id, { description: e.target.value })}
                        size={20}
                      />
                      <select
                        className="text-sm border rounded px-2 py-1"
                        value={hotspot.targetNodeId || ''}
                        onChange={(e) => updateHotspot(node.id, hotspot.id, { targetNodeId: e.target.value || undefined })}
                      >
                        <option value="">No target</option>
                        {nodes.filter(n => n.id !== node.id).map(n => (
                          <option key={n.id} value={n.id}>
                            {n.title || `Node ${nodes.indexOf(n) + 1}`}
                          </option>
                        ))}
                      </select>
                      <div className="text-xs text-gray-500">
                        Position: ({hotspot.x.toFixed(2)}, {hotspot.y.toFixed(2)})
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeHotspot(node.id, hotspot.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {nodes.length > 0 && (
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={createTourMutation.isPending}
          >
            <Save className="h-4 w-4 mr-2" />
            {createTourMutation.isPending ? 'Saving...' : 'Save Tour'}
          </Button>
        </div>
      )}
    </div>
  )
}


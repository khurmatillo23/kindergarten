import { useEffect, useRef, useState } from 'react'
import { Viewer } from '@photo-sphere-viewer/core'
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin'
import '@photo-sphere-viewer/core/index.css'
import '@photo-sphere-viewer/markers-plugin/index.css'
import { TourNode } from '../api/tour.service'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './ui/button'

interface PhotoSphereViewerProps {
  nodes: TourNode[]
  initialNodeIndex?: number
  className?: string
  onNodeChange?: (nodeIndex: number) => void
}

export default function PhotoSphereViewer({
  nodes,
  initialNodeIndex = 0,
  className,
  onNodeChange
}: PhotoSphereViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<Viewer | null>(null)
  const markersPluginRef = useRef<MarkersPlugin | null>(null)
  const [currentNodeIndex, setCurrentNodeIndex] = useState(initialNodeIndex)

  useEffect(() => {
    if (!containerRef.current || nodes.length === 0) return

    const currentNode = nodes[currentNodeIndex]
    if (!currentNode) return

    // Cleanup previous viewer
    if (viewerRef.current) {
      viewerRef.current.destroy()
      viewerRef.current = null
      markersPluginRef.current = null
    }

    // Create new viewer
    const viewer = new Viewer({
      container: containerRef.current,
      panorama: currentNode.imageUrl,
      caption: currentNode.title || currentNode.description || '',
      navbar: [
        'zoom',
        'caption',
        'fullscreen'
      ],
      plugins: [MarkersPlugin],
      loadingImg: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Ccircle cx="50" cy="50" r="40" fill="none" stroke="%23ccc" stroke-width="2"/%3E%3C/text%3E%3C/svg%3E'
    })

    const plugin = viewer.getPlugin(MarkersPlugin) as MarkersPlugin | null

    if (!plugin) {
      viewerRef.current = viewer
      return () => {
        viewer.destroy()
      }
    }

    markersPluginRef.current = plugin

    plugin.clearMarkers()

    if (currentNode.hotspots && currentNode.hotspots.length > 0) {
      currentNode.hotspots.forEach((hotspot) => {
        const markerId = `hotspot-${hotspot.id}`
        plugin.addMarker({
          id: markerId,
          position: {
            yaw: hotspot.x,
            pitch: hotspot.y
          },
          html: hotspot.label || hotspot.description || '🔗',
          tooltip: hotspot.description || hotspot.label || 'Click to navigate',
          circle: 20,
          anchor: 'center center',
          data: {
            targetNodeId: hotspot.targetNodeId,
            hotspotId: hotspot.id
          }
        })
      })

      plugin.addEventListener('select-marker', (e: any) => {
        const targetNodeId = e.marker.data?.targetNodeId
        if (targetNodeId) {
          const targetIndex = nodes.findIndex(n => n.id === targetNodeId)
          if (targetIndex !== -1) {
            setCurrentNodeIndex(targetIndex)
            if (onNodeChange) {
              onNodeChange(targetIndex)
            }
          }
        }
      })
    }

    viewerRef.current = viewer

    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy()
        viewerRef.current = null
        markersPluginRef.current = null
      }
    }
  }, [nodes, currentNodeIndex, onNodeChange])

  const goToPrevious = () => {
    if (currentNodeIndex > 0) {
      const newIndex = currentNodeIndex - 1
      setCurrentNodeIndex(newIndex)
      if (onNodeChange) {
        onNodeChange(newIndex)
      }
    }
  }

  const goToNext = () => {
    if (currentNodeIndex < nodes.length - 1) {
      const newIndex = currentNodeIndex + 1
      setCurrentNodeIndex(newIndex)
      if (onNodeChange) {
        onNodeChange(newIndex)
      }
    }
  }

  if (nodes.length === 0) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className || ''}`} style={{ height: '500px' }}>
        <p className="text-gray-500">No tour nodes available</p>
      </div>
    )
  }

  return (
    <div className={`relative ${className || ''}`}>
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden" style={{ height: '500px' }} />
      
      {/* Navigation controls */}
      {nodes.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          <Button
            variant="secondary"
            size="sm"
            onClick={goToPrevious}
            disabled={currentNodeIndex === 0}
            className="bg-white/90 hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={goToNext}
            disabled={currentNodeIndex === nodes.length - 1}
            className="bg-white/90 hover:bg-white"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Node indicator */}
      {nodes.length > 1 && (
        <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm z-10">
          {currentNodeIndex + 1} / {nodes.length}
        </div>
      )}
    </div>
  )
}


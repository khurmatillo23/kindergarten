import { useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/button'
import { PublicSchoolListItem } from '../../../api/school.service'

// Fix default marker icons in Leaflet when using Webpack/Vite
const defaultIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  shadowSize: [41, 41],
})

interface SchoolMapViewProps {
  schools: PublicSchoolListItem[]
  height?: string
}

export function SchoolMapView({ schools, height = '70vh' }: SchoolMapViewProps) {
  const mapSchools = useMemo(() => schools.filter((school) => typeof school.locationLat === 'number' && typeof school.locationLng === 'number'), [schools])

  const center = useMemo(() => {
    if (!mapSchools.length) {
      return { lat: 41.2995, lng: 69.2401 } // Tashkent fallback
    }
    const { latSum, lngSum } = mapSchools.reduce(
      (acc, school) => ({ latSum: acc.latSum + (school.locationLat ?? 0), lngSum: acc.lngSum + (school.locationLng ?? 0) }),
      { latSum: 0, lngSum: 0 },
    )
    return { lat: latSum / mapSchools.length, lng: lngSum / mapSchools.length }
  }, [mapSchools])

  return (
    <div className="overflow-hidden rounded-3xl border border-gray-100 shadow-lg">
      <MapContainer center={[center.lat, center.lng]} zoom={12} style={{ height }} className="z-0">
        <TileLayer
          attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapSchools.map((school) => (
          <Marker key={school.id} position={[school.locationLat!, school.locationLng!]} icon={defaultIcon}>
            <Popup className="rounded-xl">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-900">{school.name}</h3>
                <p className="text-xs text-gray-500">{school.address || `${school.city}, ${school.district}`}</p>
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>Rating: {school.rating ? school.rating.toFixed(1) : '—'}</span>
                  <span>Fees: {formatCurrency(school.minMonthlyFee)}+</span>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="h-8 rounded-lg text-xs">
                    <Link to={`/schools/${school.id}`}>View</Link>
                  </Button>
                  <Button asChild size="sm" className="h-8 rounded-lg bg-primary text-xs text-white hover:bg-primary/90">
                    <Link to={`/apply?schoolId=${school.id}`}>Apply</Link>
                  </Button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

function formatCurrency(value?: number) {
  if (!value) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0,
  }).format(value)
}


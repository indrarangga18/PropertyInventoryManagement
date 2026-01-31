'use client'

import { useEffect, useState } from 'react'
import { MapContainer, ImageOverlay, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { Property, SitePlan } from '@prisma/client'

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'green',
  SOLD: 'red',
  BOOKED: 'yellow',
  NOT_OPEN: 'gray',
}

function getIcon(status: string) {
  const color = STATUS_COLORS[status] || 'blue'
  // Using a simple colored circle div icon for better customization
  return L.divIcon({
    className: 'custom-pin',
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

interface MapProps {
  sitePlan: SitePlan
  properties: Property[]
  onSelectProperty?: (property: Property) => void
  onUpdatePropertyPosition?: (id: string, x: number, y: number) => void
  editable?: boolean
}

export default function Map({ sitePlan, properties, onSelectProperty, onUpdatePropertyPosition, editable = false }: MapProps) {
  const [bounds, setBounds] = useState<L.LatLngBoundsExpression | null>(null)

  useEffect(() => {
    // Define the image bounds based on dimensions
    const h = sitePlan.height
    const w = sitePlan.width
    // CRS.Simple uses [0,0] as bottom-left usually, but we can map it to top-left [0,0] to [h, w]
    // In Leaflet CRS.Simple: [0,0] is top-left if we map it so? No, usually [0,0] is standard.
    // Let's use [0,0] to [height, width]
    const southWest = L.latLng(0, 0)
    const northEast = L.latLng(h, w)
    setBounds(L.latLngBounds(southWest, northEast))
  }, [sitePlan])

  if (!bounds) return null

  return (
    <MapContainer
      center={[sitePlan.height / 2, sitePlan.width / 2]}
      zoom={-1}
      minZoom={-2}
      crs={L.CRS.Simple}
      style={{ height: '100%', width: '100%', background: '#f0f0f0' }}
    >
      <ImageOverlay
        url={sitePlan.imageUrl}
        bounds={bounds}
      />
      {properties.map((property) => (
        <Marker
          key={property.id}
          position={[property.y, property.x]}
          icon={getIcon(property.status)}
          draggable={editable}
          eventHandlers={{
            click: () => onSelectProperty?.(property),
            dragend: (e) => {
              const marker = e.target
              const position = marker.getLatLng()
              onUpdatePropertyPosition?.(property.id, position.lng, position.lat) // x is lng, y is lat in CRS.Simple usually?
              // Wait, LatLng(lat, lng) -> (y, x). So position.lng is x, position.lat is y.
            }
          }}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-bold">Unit: {property.unitNumber}</p>
              <p>Status: {property.status}</p>
              <p>Price: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(property.price)}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

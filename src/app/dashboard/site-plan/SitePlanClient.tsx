'use client'

import SitePlanViewer from '@/components/Map/SitePlanViewer'
import { updatePropertyPosition } from '@/app/actions/property'
import { Property, SitePlan } from '@prisma/client'
import { useState } from 'react'
import UnitDetailPanel from '@/components/UnitDetailPanel'

interface SitePlanClientProps {
  sitePlan: SitePlan
  properties: Property[]
  userRole?: string
}

export default function SitePlanClient({ sitePlan, properties, userRole }: SitePlanClientProps) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN'

  const handleUpdatePosition = async (id: string, x: number, y: number) => {
    await updatePropertyPosition(id, x, y)
  }

  return (
    <>
      {canEdit && (
        <div className="absolute top-4 left-4 z-[1000]">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-4 py-2 rounded shadow text-sm font-medium ${
              isEditing ? 'bg-red-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            {isEditing ? 'Stop Editing' : 'Edit Pins'}
          </button>
        </div>
      )}

      <SitePlanViewer
        sitePlan={sitePlan}
        properties={properties}
        onUpdatePropertyPosition={handleUpdatePosition}
        onSelectProperty={setSelectedProperty}
        editable={isEditing}
      />
      {selectedProperty && (
        <UnitDetailPanel 
          property={selectedProperty} 
          onClose={() => setSelectedProperty(null)}
        />
      )}
    </>
  )
}

'use client'

import dynamic from 'next/dynamic'
import { Property, SitePlan } from '@prisma/client'

const Map = dynamic(() => import('./Map'), {
  ssr: false,
  loading: () => <div className="h-full w-full flex items-center justify-center bg-gray-100">Loading Map...</div>
})

interface SitePlanViewerProps {
  sitePlan: SitePlan
  properties: Property[]
  onUpdatePropertyPosition?: (id: string, x: number, y: number) => void
  onSelectProperty?: (property: Property) => void
  editable?: boolean
}

export default function SitePlanViewer(props: SitePlanViewerProps) {
  return <Map {...props} />
}

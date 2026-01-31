'use client'

import { Property, Booking } from '@prisma/client'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

type PropertyWithBooking = Property & { bookings: Booking[] }

interface InventoryTableProps {
  properties: PropertyWithBooking[]
  clusters: string[]
}

export default function InventoryTable({ properties, clusters }: InventoryTableProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'ALL')
  const [clusterFilter, setClusterFilter] = useState(searchParams.get('cluster') || 'ALL')

  const handleFilterChange = (type: 'status' | 'cluster', value: string) => {
    if (type === 'status') setStatusFilter(value)
    if (type === 'cluster') setClusterFilter(value)

    const params = new URLSearchParams(searchParams.toString())
    if (value === 'ALL') {
      params.delete(type)
    } else {
      params.set(type, value)
    }
    router.push(`?${params.toString()}`)
  }

  const handleExport = () => {
    const headers = ['Unit Number', 'Cluster', 'Status', 'Price', 'Land Size', 'Building Size', 'Direction']
    const csvContent = [
      headers.join(','),
      ...properties.map(p => [
        p.unitNumber,
        p.cluster,
        p.status,
        p.price,
        p.landSize,
        p.buildingSize,
        p.direction
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'inventory_export.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="ALL">All Status</option>
            <option value="AVAILABLE">Available</option>
            <option value="SOLD">Sold</option>
            <option value="BOOKED">Booked</option>
            <option value="NOT_OPEN">Not Open</option>
          </select>

          <select
            value={clusterFilter}
            onChange={(e) => handleFilterChange('cluster', e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="ALL">All Clusters</option>
            {clusters.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cluster</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specs (L/B)</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Direction</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {properties.map((property) => (
              <tr key={property.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{property.unitNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${property.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 
                      property.status === 'SOLD' ? 'bg-red-100 text-red-800' : 
                      property.status === 'BOOKED' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                    {property.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{property.cluster}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(property.price)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{property.landSize}m² / {property.buildingSize}m²</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{property.direction}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

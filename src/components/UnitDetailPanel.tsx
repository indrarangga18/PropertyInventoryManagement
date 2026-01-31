'use client'

import { Property } from '@prisma/client'
import { useState } from 'react'
import { reserveUnit } from '@/app/actions/booking'

interface UnitDetailPanelProps {
  property: Property
  onClose: () => void
  userRole?: string
}

export default function UnitDetailPanel({ property, onClose, userRole }: UnitDetailPanelProps) {
  const [isReserving, setIsReserving] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    const result = await reserveUnit(property.id, customerName, customerPhone)
    if (result.success) {
      setSuccess('Unit reserved successfully!')
      setTimeout(() => {
        onClose()
      }, 2000)
    } else {
      setError(result.error || 'Failed to reserve unit')
    }
  }

  return (
    <div className="absolute top-4 right-4 bg-white p-6 rounded-lg shadow-xl z-[1000] w-80 max-h-[90vh] overflow-y-auto border border-gray-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-xl text-gray-900">Unit {property.unitNumber}</h3>
          <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full mt-1 
            ${property.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 
              property.status === 'SOLD' ? 'bg-red-100 text-red-800' : 
              property.status === 'BOOKED' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
            {property.status}
          </span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-100">
          <span className="sr-only">Close</span>
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-3 text-sm text-gray-600">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="block text-xs text-gray-500 uppercase">Cluster</span>
            <span className="font-medium text-gray-900">{property.cluster}</span>
          </div>
          <div>
            <span className="block text-xs text-gray-500 uppercase">Direction</span>
            <span className="font-medium text-gray-900">{property.direction}</span>
          </div>
          <div>
            <span className="block text-xs text-gray-500 uppercase">Land Size</span>
            <span className="font-medium text-gray-900">{property.landSize} m²</span>
          </div>
          <div>
            <span className="block text-xs text-gray-500 uppercase">Building Size</span>
            <span className="font-medium text-gray-900">{property.buildingSize} m²</span>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <span className="block text-xs text-gray-500 uppercase">Price</span>
          <span className="text-lg font-bold text-blue-600">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(property.price)}
          </span>
        </div>

        {property.status === 'AVAILABLE' && !isReserving && (
          <div className="pt-4 mt-2">
            <button
              onClick={() => setIsReserving(true)}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Reserve Unit
            </button>
          </div>
        )}

        {isReserving && (
          <form onSubmit={handleReserve} className="mt-4 pt-4 border-t border-gray-100 space-y-3">
            <h4 className="font-medium text-gray-900">Booking Details</h4>
            <div>
              <label className="block text-xs font-medium text-gray-700">Customer Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Phone Number</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            
            {error && <p className="text-red-500 text-xs">{error}</p>}
            {success && <p className="text-green-500 text-xs">{success}</p>}

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsReserving(false)}
                className="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
              >
                Confirm
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

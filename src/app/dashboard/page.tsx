import { prisma } from '@/lib/prisma'
import { Home, DollarSign, Key, Users, PieChart } from 'lucide-react'

async function getStats() {
  const totalUnits = await prisma.property.count()
  const soldUnits = await prisma.property.count({ where: { status: 'SOLD' } })
  const bookedUnits = await prisma.property.count({ where: { status: 'BOOKED' } })
  const availableUnits = await prisma.property.count({ where: { status: 'AVAILABLE' } })
  
  // Calculate revenue (based on SOLD units)
  const soldProperties = await prisma.property.findMany({ 
    where: { status: 'SOLD' },
    select: { price: true }
  })
  const revenue = soldProperties.reduce((acc, curr) => acc + curr.price, 0)

  // Calculate projected revenue (SOLD + BOOKED)
  const bookedProperties = await prisma.property.findMany({
    where: { status: 'BOOKED' },
    select: { price: true }
  })
  const projectedRevenue = revenue + bookedProperties.reduce((acc, curr) => acc + curr.price, 0)

  const soldRate = totalUnits > 0 ? ((soldUnits / totalUnits) * 100).toFixed(1) : '0'

  // Recent Bookings
  const recentBookings = await prisma.booking.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      property: true,
      user: true,
    }
  })

  return { totalUnits, soldUnits, bookedUnits, availableUnits, revenue, projectedRevenue, soldRate, recentBookings }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards = [
    { name: 'Total Units', value: stats.totalUnits, icon: Home, color: 'bg-blue-500' },
    { name: 'Sold Rate', value: `${stats.soldRate}%`, icon: PieChart, color: 'bg-green-500' },
    { name: 'Remaining', value: stats.availableUnits, icon: Key, color: 'bg-yellow-500' },
    { name: 'Revenue (Sold)', value: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(stats.revenue), icon: DollarSign, color: 'bg-purple-500' },
  ]

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.name} className="bg-white rounded-lg shadow p-6 flex items-center">
            <div className={`${card.color} p-4 rounded-full text-white mr-4`}>
              <card.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{card.name}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Bookings</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.recentBookings.length > 0 ? (
                  stats.recentBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{booking.property.unitNumber}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.customerName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.user.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(booking.bookingDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
                            booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">No bookings found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Stats or Chart Placeholder */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Inventory Status</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-medium text-gray-600 mb-1">
                <span>Available</span>
                <span>{stats.availableUnits} units</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${(stats.availableUnits / stats.totalUnits) * 100}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm font-medium text-gray-600 mb-1">
                <span>Booked</span>
                <span>{stats.bookedUnits} units</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-yellow-500 h-2.5 rounded-full" style={{ width: `${(stats.bookedUnits / stats.totalUnits) * 100}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm font-medium text-gray-600 mb-1">
                <span>Sold</span>
                <span>{stats.soldUnits} units</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${(stats.soldUnits / stats.totalUnits) * 100}%` }}></div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-gray-100">
             <h4 className="text-sm font-medium text-gray-500 mb-2">Projected Revenue (Inc. Bookings)</h4>
             <p className="text-2xl font-bold text-gray-900">
               {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(stats.projectedRevenue)}
             </p>
          </div>
        </div>
      </div>
    </div>
  )
}

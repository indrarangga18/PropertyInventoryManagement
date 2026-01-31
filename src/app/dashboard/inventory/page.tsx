import { prisma } from '@/lib/prisma'
import InventoryTable from './InventoryTable'

export default async function InventoryPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const status = typeof searchParams.status === 'string' ? searchParams.status : undefined
  const cluster = typeof searchParams.cluster === 'string' ? searchParams.cluster : undefined
  
  const where: any = {}
  if (status && status !== 'ALL') where.status = status
  if (cluster && cluster !== 'ALL') where.cluster = cluster

  const properties = await prisma.property.findMany({
    where,
    orderBy: { unitNumber: 'asc' },
    include: {
      bookings: {
        where: { status: 'PENDING' }, // Only fetch active bookings
        take: 1,
      }
    }
  })

  // Get unique clusters for filter
  const clusters = await prisma.property.findMany({
    select: { cluster: true },
    distinct: ['cluster']
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
      </div>
      
      <InventoryTable 
        properties={properties} 
        clusters={clusters.map(c => c.cluster)} 
      />
    </div>
  )
}

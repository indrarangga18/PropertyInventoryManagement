import { prisma } from '@/lib/prisma'
import SitePlanClient from '../SitePlanClient'
import { getSession } from '@/lib/auth'
import { notFound } from 'next/navigation'

interface SitePlanDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function SitePlanDetailPage({ params }: SitePlanDetailPageProps) {
  const { id } = await params
  const session = await getSession()
  const sitePlan = await prisma.sitePlan.findUnique({
    where: { id },
    include: {
      properties: true,
    }
  })

  if (!sitePlan) {
    notFound()
  }

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold">{sitePlan.name}</h2>
        <div className="flex space-x-2 text-sm">
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-500 mr-1"></span> Available</div>
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-yellow-500 mr-1"></span> Booked</div>
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-red-500 mr-1"></span> Sold</div>
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-gray-500 mr-1"></span> Not Open</div>
        </div>
      </div>
      <div className="flex-1 border border-gray-300 rounded overflow-hidden relative">
        <SitePlanClient 
          sitePlan={sitePlan} 
          properties={sitePlan.properties} 
          userRole={session?.user?.role}
        />
      </div>
    </div>
  )
}

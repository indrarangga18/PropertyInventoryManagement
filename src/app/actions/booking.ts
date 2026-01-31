'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/auth'

export async function reserveUnit(propertyId: string, customerName: string, customerPhone: string) {
  const session = await getSession()
  if (!session) {
    return { error: 'Unauthorized' }
  }

  try {
    // Start a transaction
    await prisma.$transaction(async (tx) => {
      const property = await tx.property.findUnique({
        where: { id: propertyId }
      })

      if (!property) throw new Error('Property not found')
      if (property.status !== 'AVAILABLE') throw new Error('Property is not available')

      // Create Booking
      await tx.booking.create({
        data: {
          propertyId,
          userId: session.user.id,
          customerName,
          customerPhone,
          expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours expiry
          status: 'PENDING',
        }
      })

      // Update Property Status
      await tx.property.update({
        where: { id: propertyId },
        data: { status: 'BOOKED' }
      })

      // Create Audit Log
      await tx.auditLog.create({
        data: {
          action: 'BOOKING_CREATED',
          entityId: propertyId,
          entityType: 'PROPERTY',
          userId: session.user.id,
          details: `Booked for ${customerName}`
        }
      })
    })

    revalidatePath('/dashboard/site-plan')
    return { success: true }
  } catch (error: any) {
    console.error('Booking failed:', error)
    return { error: error.message || 'Failed to reserve unit' }
  }
}

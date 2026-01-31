'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function updatePropertyPosition(id: string, x: number, y: number) {
  try {
    await prisma.property.update({
      where: { id },
      data: { x, y },
    })
    revalidatePath('/dashboard/site-plan')
    return { success: true }
  } catch (error) {
    console.error('Failed to update property position:', error)
    return { error: 'Failed to update position' }
  }
}

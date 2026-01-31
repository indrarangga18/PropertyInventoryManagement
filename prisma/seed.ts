import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create Super Admin if not exists
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Super Admin',
      password: 'password123',
      role: 'SUPER_ADMIN',
    },
  })

  const marketing = await prisma.user.upsert({
    where: { email: 'marketing@example.com' },
    update: {},
    create: {
      email: 'marketing@example.com',
      name: 'Jane Doe',
      password: 'password123',
      role: 'MARKETING',
    },
  })

  // Create a default Site Plan
  const sitePlan = await prisma.sitePlan.create({
    data: {
      name: 'Grand Cluster Phase 1',
      imageUrl: '/site-plan-demo.jpg', // Placeholder image
      width: 2000,
      height: 1500,
    }
  })

  // Create Properties linked to Site Plan
  const clusters = ['A', 'B', 'C']
  const directions = ['North', 'South', 'East', 'West']

  for (let i = 1; i <= 20; i++) {
    const cluster = clusters[Math.floor(Math.random() * clusters.length)]
    const unitNumber = `${cluster}-${i}`
    
    await prisma.property.upsert({
      where: { unitNumber },
      update: {
        sitePlanId: sitePlan.id
      },
      create: {
        unitNumber,
        landSize: 60 + Math.random() * 40,
        buildingSize: 45 + Math.random() * 30,
        price: 500000000 + Math.random() * 500000000,
        direction: directions[Math.floor(Math.random() * directions.length)],
        cluster,
        status: Math.random() > 0.8 ? 'SOLD' : (Math.random() > 0.7 ? 'BOOKED' : 'AVAILABLE'),
        x: Math.random() * 1000,
        y: Math.random() * 800,
        sitePlanId: sitePlan.id
      },
    })
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

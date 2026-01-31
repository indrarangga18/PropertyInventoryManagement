
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function check() {
  const plans = await prisma.sitePlan.findMany()
  console.log('Total plans:', plans.length)
  plans.forEach(p => {
    console.log(`ID: ${p.id}, Name: ${p.name}, ImageUrl Length: ${p.imageUrl.length}`)
    if (p.imageUrl.length > 100) {
        console.log(`First 100 chars: ${p.imageUrl.substring(0, 100)}`)
    }
  })
}

check().catch(console.error).finally(() => prisma.$disconnect())

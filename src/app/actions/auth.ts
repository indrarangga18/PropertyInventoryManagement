'use server'

import { login, logout } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { encrypt } from '@/lib/auth'

export async function loginAction(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  // Simple demo auth
  // In real app, check password hash
  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user || user.password !== password) {
    return { error: 'Invalid email or password' }
  }

  // Create session
  await login(formData)
  
  redirect('/dashboard')
}

export async function logoutAction() {
  await logout()
  redirect('/login')
}

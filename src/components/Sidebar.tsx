'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Map, Users, FileText, Settings, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'
import { logoutAction } from '@/app/actions/auth'
import { useState } from 'react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Site Plan', href: '/dashboard/site-plan', icon: Map },
  { name: 'Inventory', href: '/dashboard/inventory', icon: FileText },
  { name: 'Team', href: '/dashboard/team', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={clsx("flex flex-col bg-gray-900 text-white min-h-screen transition-all duration-300", collapsed ? "w-20" : "w-64")}>
      <div className={clsx("flex items-center h-16 border-b border-gray-800 px-4", collapsed ? "justify-center" : "justify-between")}>
        {!collapsed && <span className="text-xl font-bold truncate">PropManage</span>}
        <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-white focus:outline-none"
        >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="px-2 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={clsx(
                  isActive ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                  'group flex items-center px-2 py-2 text-sm font-medium rounded-md',
                  collapsed ? 'justify-center' : ''
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon
                  className={clsx(
                    isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-300',
                    'flex-shrink-0 h-6 w-6',
                    !collapsed && 'mr-3'
                  )}
                  aria-hidden="true"
                />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            )
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={() => logoutAction()}
          className={clsx(
            "flex items-center w-full px-2 py-2 text-sm font-medium rounded-md hover:bg-gray-700 hover:text-white group",
            collapsed ? 'justify-center' : ''
          )}
          title={collapsed ? "Sign Out" : undefined}
        >
          <LogOut className={clsx("h-6 w-6 text-gray-400 group-hover:text-gray-300", !collapsed && "mr-3")} />
          {!collapsed && <span className="truncate">Sign Out</span>}
        </button>
      </div>
    </div>
  )
}

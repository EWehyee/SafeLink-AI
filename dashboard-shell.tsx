'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  ScanSearch,
  KeyRound,
  MessageSquareWarning,
  Sparkles,
  GraduationCap,
  Trophy,
  LifeBuoy,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/scanner', label: 'Link Scanner', icon: ScanSearch },
  { href: '/dashboard/password', label: 'Password Analyzer', icon: KeyRound },
  { href: '/dashboard/scam', label: 'Scam Detector', icon: MessageSquareWarning },
  { href: '/dashboard/assistant', label: 'AI Assistant', icon: Sparkles },
  { href: '/dashboard/learn', label: 'Learning Hub', icon: GraduationCap },
  { href: '/dashboard/quiz', label: 'Security Quiz', icon: Trophy },
  { href: '/dashboard/recovery', label: 'Recovery Guide', icon: LifeBuoy },
]

export function DashboardShell({
  user,
  children,
}: {
  user: { name: string; email: string }
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const signOut = async () => {
    await authClient.signOut()
    router.push('/')
    router.refresh()
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map((item) => {
        const active =
          item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )

  const account = (
    <div className="border-t border-sidebar-border pt-4">
      <div className="mb-3 px-1">
        <p className="truncate text-sm font-medium text-sidebar-foreground">
          {user.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={signOut}
        className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
      >
        <LogOut className="size-4" />
        Sign out
      </Button>
    </div>
  )

  return (
    <div className="flex min-h-svh bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 md:flex">
        <Link href="/dashboard" className="px-1">
          <Logo />
        </Link>
        {nav}
        {account}
      </aside>

      {/* Mobile top bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-sidebar px-4 py-3 md:hidden">
          <Link href="/dashboard">
            <Logo />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </Button>
        </header>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <aside className="absolute inset-y-0 left-0 flex w-72 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4">
              <div className="flex items-center justify-between px-1">
                <Logo />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="size-5" />
                </Button>
              </div>
              {nav}
              {account}
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

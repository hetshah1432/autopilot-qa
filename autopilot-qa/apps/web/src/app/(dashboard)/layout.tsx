"use client"

import { ReactNode, useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import { 
  LayoutDashboard, 
  FolderKanban, 
  Search, 
  FileText, 
  Settings, 
  LogOut, 
  Bell, 
  User, 
  Menu, 
  X,
  Zap
} from "lucide-react"
import { cn } from "utils"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { toast } from "sonner"

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Scans", href: "/scans", icon: Search },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [hasHydrated, setHasHydrated] = useState(false)
  const [showDot, setShowDot] = useState(false)
  const pathname = usePathname()
  const { user, signOut } = useAuth()

  useEffect(() => {
    setHasHydrated(true)
  }, [])

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen)

  if (!hasHydrated) return null

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ 
          width: isSidebarOpen ? 260 : 80,
          x: isMobileMenuOpen ? 0 : (typeof window !== 'undefined' && window.innerWidth < 1024 ? -260 : 0)
        }}
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-surface border-r border-border lg:relative flex flex-col transition-all duration-300 ease-in-out",
          !isMobileMenuOpen && "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 bg-primary/20 flex items-center justify-center rounded-lg text-primary flex-shrink-0">
               <Zap className="w-5 h-5 fill-primary" />
            </div>
            {isSidebarOpen && (
              <span className="font-bold whitespace-nowrap tracking-tight">AUTOPILOT QA</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link key={item.name} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-all group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted hover:bg-white/5 hover:text-foreground"
                )}>
                  <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "" : "group-hover:scale-110 transition-transform")} />
                  {isSidebarOpen && <span className="font-medium">{item.name}</span>}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* User Info / Signout */}
        <div className="p-4 border-t border-border">
          <button 
            onClick={signOut}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-muted hover:bg-error/10 hover:text-error transition-all group"
            )}
          >
            <LogOut className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
            {isSidebarOpen && <span className="font-medium">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-surface/50 backdrop-blur-md border-b border-border flex items-center justify-between px-6 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 hover:bg-white/5 rounded-lg text-muted"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleSidebar}
              className="hidden lg:block p-2 hover:bg-white/5 rounded-lg text-muted"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h2 className="font-semibold text-lg hidden sm:block">
              {navItems.find(item => pathname.startsWith(item.href))?.name || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-4 relative">
            <button 
              onClick={() => {
                setShowDot(false)
                toast.info("Notification center", {
                  description: "You're all caught up with your latest audits."
                })
              }}
              className="p-2 hover:bg-white/5 rounded-lg text-muted relative group transition-all"
            >
              <Bell className="w-5 h-5 group-hover:scale-110" />
              {showDot && (
                 <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface animate-pulse" />
              )}
            </button>
            <div className="h-8 w-[1px] bg-border mx-2" />
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium leading-none">{user?.user_metadata?.full_name || "User"}</p>
                <p className="text-xs text-muted mt-1">{user?.email}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold">
                {user?.email?.[0].toUpperCase() || "U"}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10">
          <div className="max-w-7xl mx-auto">
            <ErrorBoundary>
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  )
}

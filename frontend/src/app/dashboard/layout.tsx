'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles, LayoutDashboard, FileText, Briefcase, Users, BarChart3,
  Settings, LogOut, ChevronLeft, Menu, Bell, Search, X
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const getNavItems = (role: string) => {
  const common = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/resumes', icon: FileText, label: 'Resumes' },
    { href: '/jobs', icon: Briefcase, label: 'Jobs' },
  ];
  if (role === 'admin' || role === 'recruiter') {
    return [
      ...common,
      { href: '/candidates', icon: Users, label: 'Candidates' },
      { href: '/analytics', icon: BarChart3, label: 'Analytics' },
    ];
  }
  return common;
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout, fetchMe } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      const token = localStorage.getItem('access_token');
      if (token) fetchMe(); else router.push('/auth/login');
    }
  }, [isAuthenticated, fetchMe, router]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(240 10% 3.9%)' }}>
        <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  const navItems = getNavItems(user.role);
  const dashboardHref = user.role === 'applicant' ? '/dashboard/applicant' : '/dashboard/recruiter';

  const SidebarContent = () => (
    <>
      <div className={cn("flex items-center px-4 py-5 border-b border-white/5", collapsed ? "justify-center" : "gap-3")}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        {!collapsed && <span className="font-bold text-lg tracking-tight">AI Jobz</span>}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const href = item.href === '/dashboard' ? dashboardHref : item.href;
          const isActive = pathname.startsWith(href);
          return (
            <Link key={item.href} href={href}
              className={cn('nav-link', isActive && 'active', collapsed && 'justify-center px-2')}
              onClick={() => setMobileOpen(false)}>
              <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/5 space-y-1">
        <Link href="/settings" className={cn('nav-link', collapsed && 'justify-center px-2')} onClick={() => setMobileOpen(false)}>
          <Settings className="w-[18px] h-[18px] flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
        <button onClick={logout}
          className={cn('nav-link w-full', collapsed && 'justify-center px-2')}
          style={{ color: '#f87171' }}>
          <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>

      {!collapsed && (
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
              {user.full_name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user.full_name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
          </div>
          <p className="text-[10px] text-slate-600 text-center mt-3 pt-3 border-t border-white/5">
            Developed by <span className="text-purple-400 font-semibold">Javid</span>
          </p>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(240 10% 3.9%)' }}>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex flex-col border-r border-white/5 transition-all duration-300 sticky top-0 h-screen",
        collapsed ? "w-[68px]" : "w-64"
      )} style={{ background: 'hsl(240 10% 6%)' }}>
        <SidebarContent />
      </aside>

      <button onClick={() => setCollapsed(!collapsed)}
        className="hidden lg:flex fixed z-40 items-center justify-center w-6 h-6 rounded-full border border-white/10 text-slate-400 hover:text-white transition-all"
        style={{ left: collapsed ? '56px' : '244px', top: '24px', background: 'hsl(240 10% 10%)' }}>
        <ChevronLeft className={cn("w-3 h-3 transition-transform", collapsed && "rotate-180")} />
      </button>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 flex flex-col z-10" style={{ background: 'hsl(240 10% 6%)' }}>
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-slate-500">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-white/5 flex items-center px-4 lg:px-6 gap-4 sticky top-0 z-30 backdrop-blur-xl"
          style={{ background: 'hsla(240, 10%, 3.9%, 0.8)' }}>
          <button className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg" onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 max-w-sm hidden sm:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input placeholder="Search jobs, candidates..." className="divi-input pl-9 py-2" />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <button className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 relative transition-colors">
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#7c3aed' }} />
            </button>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
              {user.full_name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

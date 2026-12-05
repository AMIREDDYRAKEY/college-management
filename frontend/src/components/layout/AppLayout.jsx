import { useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dashboardService } from '../../services/cmsService';
import { StatusBadge } from '../common/StateViews';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Faculty', 'Student'] },
  { to: '/students', label: 'Students', icon: Users, roles: ['Admin', 'Faculty'] },
  { to: '/faculty', label: 'Faculty', icon: UserCheck, roles: ['Admin', 'Faculty'] },
  { to: '/courses', label: 'Courses', icon: BookOpen, roles: ['Admin', 'Faculty', 'Student'] },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck, roles: ['Admin', 'Faculty', 'Student'] },
  { to: '/fees', label: 'Fees', icon: CreditCard, roles: ['Admin', 'Faculty', 'Student'] },
];

const PAGE_TITLES = {
  '/dashboard': 'Dashboard Overview',
  '/students': 'Student Management',
  '/faculty': 'Faculty Management',
  '/courses': 'Course Management',
  '/attendance': 'Attendance Management',
  '/fees': 'Fee Management',
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));
  const pageTitle = PAGE_TITLES[location.pathname] || 'CampusCore CMS';

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  const handleResetDemo = async () => {
    await dashboardService.resetDemoData();
    showToast('Demo dataset restored to initial state.', 'info');
    window.dispatchEvent(new CustomEvent('campuscore:data-reset'));
  };

  const roleBadgeVariant =
    user?.role === 'Admin' ? 'info' : user?.role === 'Faculty' ? 'success' : 'warning';

  return (
    <div className="flex min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                CampusCore
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                College Admin SaaS
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                id={`nav-${item.label.toLowerCase()}`}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-slate-900" data-testid="sidebar-user-name">
                {user?.name}
              </p>
              <StatusBadge label={user?.role || 'User'} variant={roleBadgeVariant} />
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-slate-900 sm:text-lg" data-testid="topbar-title">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {import.meta.env.VITE_DATA_MODE !== 'api' && (
              <button
                type="button"
                id="reset-demo-btn"
                onClick={handleResetDemo}
                title="Reset local demo data"
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:inline-flex"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            )}
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
              <span className="text-xs font-medium text-slate-700">{user?.name}</span>
              <StatusBadge label={user?.role || 'User'} variant={roleBadgeVariant} />
            </div>
            <button
              type="button"
              id="logout-btn"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

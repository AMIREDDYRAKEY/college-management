import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  CreditCard,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingSpinner, StatusBadge } from '../components/common/StateViews';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/cmsService';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
    const refreshSummary = () => loadSummary();
    window.addEventListener('campuscore:data-reset', refreshSummary);
    window.addEventListener('campuscore:data-change', refreshSummary);
    return () => {
      window.removeEventListener('campuscore:data-reset', refreshSummary);
      window.removeEventListener('campuscore:data-change', refreshSummary);
    };
  }, [loadSummary]);

  if (loading) return <LoadingSpinner label="Loading dashboard summary..." />;
  if (error) return <ErrorState message={error} onRetry={loadSummary} />;

  const kpiCards = [
    {
      label: 'Total Students',
      value: summary.totalStudents,
      subtext: 'Active enrolled students',
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
      link: user?.role === 'Student' ? null : '/students',
      testId: 'kpi-total-students',
    },
    {
      label: 'Total Faculty',
      value: summary.totalFaculty,
      subtext: 'Teaching & academic staff',
      icon: UserCheck,
      color: 'bg-emerald-50 text-emerald-600',
      link: user?.role === 'Student' ? null : '/faculty',
      testId: 'kpi-total-faculty',
    },
    {
      label: 'Total Courses',
      value: summary.totalCourses,
      subtext: 'Active degree programs',
      icon: BookOpen,
      color: 'bg-sky-50 text-sky-600',
      link: '/courses',
      testId: 'kpi-total-courses',
    },
    {
      label: 'Attendance Rate',
      value: `${summary.attendance.rate}%`,
      subtext: `${summary.attendance.presentCount} present / ${summary.attendance.absentCount} absent`,
      icon: CalendarCheck,
      color: 'bg-amber-50 text-amber-600',
      link: '/attendance',
      testId: 'kpi-attendance-rate',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              data-testid={card.testId}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">{card.subtext}</span>
                {card.link && (
                  <Link
                    to={card.link}
                    className="inline-flex items-center gap-0.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    View <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
          data-testid="kpi-fee-collection"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Fee Collection Summary</h2>
                <p className="text-xs text-slate-500">Academic fee billing vs simulated receipts</p>
              </div>
            </div>
            <StatusBadge label={`${summary.fees.collectionRate}% Collected`} variant="success" />
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-600">
                <span>Collection Progress</span>
                <span>{summary.fees.collectionRate}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${summary.fees.collectionRate}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">Collected</p>
                <p className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
                  {formatCurrency(summary.fees.collected)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">Pending</p>
                <p className="mt-1 text-lg font-bold text-amber-700 tabular-nums">
                  {formatCurrency(summary.fees.pending)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span>Total Billed: {formatCurrency(summary.fees.totalExpected)}</span>
              <Link to="/fees" className="font-medium text-indigo-600 hover:text-indigo-700">
                Manage Fees →
              </Link>
            </div>
          </div>
        </div>

        <div
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3"
          data-testid="recent-activities"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Recent Activities</h2>
                <p className="text-xs text-slate-500">Latest system updates across modules</p>
              </div>
            </div>
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            {summary.recentActivities.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No recent activities logged.</p>
            ) : (
              summary.recentActivities.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900">{item.action}</span>
                      <StatusBadge label={item.module} variant="neutral" />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-600">{item.detail}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

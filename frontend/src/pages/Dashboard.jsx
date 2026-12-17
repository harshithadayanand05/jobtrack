import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  CalendarCheck,
  Trophy,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import api, { getErrorMessage } from '../services/api';
import { Spinner } from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { STATUS_COLORS } from '../utils/constants';
import { formatDate, formatDateTime } from '../utils/format';

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span className={`rounded-lg p-2 ${tone}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error) return <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>;

  const { totals, statusDistribution, monthlyActivity, upcomingDeadlines, recentApplications, upcomingInterviews } = stats;
  const pieData = statusDistribution.filter((s) => s.count > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">An overview of your job search.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total applications" value={totals.total} icon={Briefcase} tone="bg-indigo-50 text-indigo-600" />
        <StatCard label="In progress" value={totals.inProgress} icon={Clock} tone="bg-blue-50 text-blue-600" />
        <StatCard label="Interview stage" value={totals.interviewInvitations} icon={CalendarCheck} tone="bg-amber-50 text-amber-600" />
        <StatCard label="Offers" value={totals.offers} icon={Trophy} tone="bg-emerald-50 text-emerald-600" />
        <StatCard label="Rejected" value={totals.rejected} icon={XCircle} tone="bg-red-50 text-red-600" />
        <StatCard label="Overdue" value={totals.overdue} icon={AlertTriangle} tone="bg-orange-50 text-orange-600" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-medium text-slate-900">Status distribution</h2>
          {pieData.length === 0 ? (
            <EmptyState title="No applications yet" description="Add an application to see your status breakdown." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="count" nameKey="status" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {pieData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-medium text-slate-900">Applications per month</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Applications" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="mb-3 font-medium text-slate-900">Upcoming deadlines</h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-slate-500">No deadlines in the next 30 days.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingDeadlines.map((app) => (
                <li key={app._id} className="py-3">
                  <Link to={`/applications/${app._id}`} className="block hover:text-indigo-600">
                    <p className="text-sm font-medium">{app.company}</p>
                    <p className="text-xs text-slate-500">
                      {app.jobTitle} · due {formatDate(app.deadline)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-medium text-slate-900">Upcoming interviews</h2>
          {upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-500">No interviews scheduled.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingInterviews.map((iv) => (
                <li key={iv._id} className="py-3">
                  <p className="text-sm font-medium">{iv.application?.company || 'Application'}</p>
                  <p className="text-xs text-slate-500">
                    {iv.roundName} · {formatDateTime(iv.scheduledAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-medium text-slate-900">Recent applications</h2>
          {recentApplications.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing here yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentApplications.map((app) => (
                <li key={app._id} className="flex items-center justify-between gap-2 py-3">
                  <Link to={`/applications/${app._id}`} className="min-w-0 hover:text-indigo-600">
                    <p className="truncate text-sm font-medium">{app.company}</p>
                    <p className="truncate text-xs text-slate-500">{app.jobTitle}</p>
                  </Link>
                  <StatusBadge status={app.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

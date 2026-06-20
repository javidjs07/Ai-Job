'use client';
import { useEffect, useState } from 'react';
import { dashboardApi, RecruiterDashboard } from '@/lib/api';
import { Users, Briefcase, FileText, TrendingUp, UserCheck, UserX, Award, ArrowUpRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Area, AreaChart
} from 'recharts';

const COLORS = ['#7c3aed', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#06b6d4'];

const STATUS_LABELS: Record<string, string> = {
  applied: 'Applied', screening: 'Screening', shortlisted: 'Shortlisted',
  interview: 'Interview', offer: 'Offer', hired: 'Hired', rejected: 'Rejected', withdrawn: 'Withdrawn',
};

function StatCard({ icon: Icon, label, value, color, trend }: {
  icon: any; label: string; value: string | number; color: string; trend?: string;
}) {
  const colorMap: Record<string, { bg: string; text: string; cls: string }> = {
    purple: { bg: 'rgba(124,58,237,0.15)', text: '#a78bfa', cls: 'purple' },
    blue: { bg: 'rgba(14,165,233,0.15)', text: '#38bdf8', cls: 'blue' },
    green: { bg: 'rgba(16,185,129,0.15)', text: '#34d399', cls: 'green' },
    amber: { bg: 'rgba(245,158,11,0.15)', text: '#fbbf24', cls: 'amber' },
    red: { bg: 'rgba(239,68,68,0.15)', text: '#f87171', cls: 'red' },
  };
  const c = colorMap[color];
  return (
    <div className={`stat-card ${c.cls} animate-fade-up`}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: c.bg }}>
          <Icon className="w-5 h-5" style={{ color: c.text }} />
        </div>
        {trend && (
          <span className="flex items-center gap-0.5 text-xs font-semibold text-emerald-400">
            <ArrowUpRight className="w-3 h-3" />{trend}
          </span>
        )}
      </div>
      <div className="text-3xl font-bold tracking-tight">{value}</div>
      <div className="text-sm text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}

export default function RecruiterDashboardPage() {
  const [data, setData] = useState<RecruiterDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.recruiter().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="h-10 w-64 bg-white/5 rounded-xl animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );
  if (!data) return null;

  const funnelData = Object.entries(data.hiring_funnel).map(([status, count]) => ({
    name: STATUS_LABELS[status] || status, value: count,
  })).filter(d => d.value > 0);

  const scoreDistData = Object.entries(data.ats_score_distribution).map(([range, count]) => ({ range, count }));
  const topSkillsData = data.top_skills.slice(0, 8).map(s => ({ name: s.skill, count: s.count }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recruiter Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time overview of your hiring pipeline</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399' }}>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Data
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Applicants" value={data.total_applicants} color="purple" trend="+12%" />
        <StatCard icon={Briefcase} label="Active Jobs" value={data.total_jobs} color="blue" />
        <StatCard icon={FileText} label="Total Resumes" value={data.total_resumes} color="green" />
        <StatCard icon={TrendingUp} label="Avg ATS Score" value={`${data.average_ats_score}%`} color="amber" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={UserCheck} label="Shortlisted" value={data.shortlisted} color="green" />
        <StatCard icon={Award} label="Hired" value={data.hired} color="purple" />
        <StatCard icon={UserX} label="Rejected" value={data.rejected} color="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">Hiring Funnel</h3>
          <p className="text-xs text-slate-500 mb-4">Distribution of applications by stage</p>
          {funnelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={funnelData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={2}
                  label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {funnelData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-slate-500 text-sm">No application data yet</div>
          )}
        </div>

        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">ATS Score Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">How candidates score across the pool</p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={scoreDistData}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem' }} />
              <Area type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} fill="url(#scoreGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {topSkillsData.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">Top Skills in Candidate Pool</h3>
          <p className="text-xs text-slate-500 mb-4">Most common skills across all resumes</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topSkillsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#a1a1aa' }} width={100} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem' }} />
              <Bar dataKey="count" fill="#0ea5e9" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.recent_applications.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-4">Recent Applications</h3>
          <div className="overflow-x-auto">
            <table className="divi-table">
              <thead><tr><th>Candidate</th><th>Position</th><th>Status</th><th>Applied</th></tr></thead>
              <tbody>
                {data.recent_applications.map((app) => (
                  <tr key={app.id}>
                    <td className="font-medium">{app.candidate}</td>
                    <td className="text-slate-400">{app.job}</td>
                    <td>
                      <span className={`badge ${
                        app.status === 'hired' ? 'badge-green' :
                        app.status === 'rejected' ? 'badge-red' :
                        app.status === 'shortlisted' ? 'badge-blue' : 'badge-gray'
                      }`}>{app.status}</span>
                    </td>
                    <td className="text-slate-500 text-xs">{new Date(app.applied_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

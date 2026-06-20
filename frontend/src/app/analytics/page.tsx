'use client';
import { useEffect, useState } from 'react';
import { dashboardApi, RecruiterDashboard } from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { BarChart3, TrendingUp, Target } from 'lucide-react';

const COLORS = ['#7c3aed', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];
const tooltipStyle = { background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', fontSize: '12px' };
const axisStyle = { fontSize: 12, fill: '#71717a' };

export default function AnalyticsPage() {
  const [data, setData] = useState<RecruiterDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.recruiter().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="h-10 w-48 bg-white/5 rounded-xl animate-pulse" />
      <div className="grid grid-cols-2 gap-6">{[...Array(4)].map((_, i) => <div key={i} className="h-72 bg-white/5 rounded-2xl animate-pulse" />)}</div>
    </div>
  );
  if (!data) return null;

  const funnelData = Object.entries(data.hiring_funnel).filter(([, v]) => v > 0).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1), value: count,
  }));
  const scoreDistData = Object.entries(data.ats_score_distribution).map(([range, count]) => ({ range, count }));
  const topSkillsData = data.top_skills.slice(0, 10);
  const radarData = [
    { subject: 'Applied', value: data.hiring_funnel.applied || 0 },
    { subject: 'Screening', value: data.hiring_funnel.screening || 0 },
    { subject: 'Shortlisted', value: data.hiring_funnel.shortlisted || 0 },
    { subject: 'Interview', value: data.hiring_funnel.interview || 0 },
    { subject: 'Hired', value: data.hiring_funnel.hired || 0 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-slate-500 mt-1">Comprehensive hiring pipeline insights</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa' }}>
          <BarChart3 className="w-3.5 h-3.5" /> {data.total_applicants} Total Applicants
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">Hiring Funnel Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Applications by current stage</p>
          {funnelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={funnelData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} dataKey="value" paddingAngle={2} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {funnelData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-[280px] flex items-center justify-center text-slate-500 text-sm">No data yet</div>}
        </div>

        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-1"><Target className="w-4 h-4 text-purple-400" /><h3 className="font-bold">Pipeline Radar</h3></div>
          <p className="text-xs text-slate-500 mb-4">Candidate flow across hiring stages</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#a1a1aa' }} />
              <PolarRadiusAxis tick={{ fontSize: 10, fill: '#71717a' }} />
              <Radar dataKey="value" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.35} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="divi-card-solid p-6 animate-fade-up">
        <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-4 h-4 text-sky-400" /><h3 className="font-bold">ATS Score Distribution</h3></div>
        <p className="text-xs text-slate-500 mb-4">How the candidate pool scores overall</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={scoreDistData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="range" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {topSkillsData.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">Top 10 Skills in Talent Pool</h3>
          <p className="text-xs text-slate-500 mb-4">Most frequently occurring skills across all resumes</p>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={topSkillsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="skill" tick={{ fontSize: 12, fill: '#a1a1aa' }} width={110} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#7c3aed" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Average ATS Score', value: `${data.average_ats_score}%`, color: '#a78bfa', bg: 'rgba(124,58,237,0.15)' },
          { label: 'Shortlisted', value: data.shortlisted, color: '#34d399', bg: 'rgba(16,185,129,0.15)' },
          { label: 'Hired', value: data.hired, color: '#38bdf8', bg: 'rgba(14,165,233,0.15)' },
          { label: 'Rejected', value: data.rejected, color: '#f87171', bg: 'rgba(239,68,68,0.15)' },
        ].map(s => (
          <div key={s.label} className="stat-card animate-fade-up">
            <div className="text-3xl font-bold tracking-tight" style={{ color: s.color }}>{s.value}</div>
            <div className="text-sm text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

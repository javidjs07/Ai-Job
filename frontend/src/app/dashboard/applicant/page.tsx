'use client';
import { useEffect, useState } from 'react';
import { dashboardApi, ApplicantDashboard } from '@/lib/api';
import { FileText, Briefcase, TrendingUp, Target, AlertCircle, Lightbulb, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Link from 'next/link';

function ScoreRing({ score, size = 160 }: { score: number; size?: number }) {
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const glowClass = score >= 75 ? 'score-glow-green' : score >= 50 ? 'score-glow-amber' : 'score-glow-red';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className={`-rotate-90 ${glowClass}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-1000" />
      </svg>
      <div className="absolute text-center">
        <div className="text-4xl font-extrabold">{score.toFixed(0)}</div>
        <div className="text-xs text-slate-500 mt-1">ATS Score</div>
      </div>
    </div>
  );
}

export default function ApplicantDashboardPage() {
  const [data, setData] = useState<ApplicantDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.applicant().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="h-10 w-64 bg-white/5 rounded-xl animate-pulse" />
      <div className="grid grid-cols-2 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />)}</div>
    </div>
  );
  if (!data) return null;

  const statusData = Object.entries(data.applications_by_status).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1), count,
  }));
  const recentScoreData = data.recent_scores.map(s => ({
    job: s.job_title.length > 14 ? s.job_title.slice(0, 14) + '…' : s.job_title,
    ats: Math.round(s.ats_score), skills: Math.round(s.skill_match),
  }));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Dashboard</h1>
          <p className="text-slate-500 mt-1">Track applications and grow your profile</p>
        </div>
        <Link href="/jobs" className="btn-primary flex items-center gap-2 text-sm">
          Browse Jobs <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: FileText, label: 'Resumes', value: data.resume_count, color: '#38bdf8', bg: 'rgba(14,165,233,0.15)' },
          { icon: Briefcase, label: 'Applications', value: data.application_count, color: '#a78bfa', bg: 'rgba(124,58,237,0.15)' },
          { icon: TrendingUp, label: 'Avg ATS Score', value: data.average_ats_score ? `${data.average_ats_score}%` : 'N/A', color: '#fbbf24', bg: 'rgba(245,158,11,0.15)' },
          { icon: Target, label: 'Latest Score', value: data.latest_ats_score ? `${data.latest_ats_score.toFixed(0)}%` : 'N/A', color: '#34d399', bg: 'rgba(16,185,129,0.15)' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card animate-fade-up">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="text-3xl font-bold tracking-tight">{value}</div>
            <div className="text-sm text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="divi-card-solid p-6 flex flex-col items-center animate-fade-up">
          <h3 className="font-bold self-start mb-6">Latest ATS Score</h3>
          {data.latest_ats_score ? (
            <>
              <ScoreRing score={data.latest_ats_score} />
              <div className="w-full grid grid-cols-3 gap-3 mt-6">
                {[
                  { label: 'Excellent', range: '75-100', color: '#34d399', bg: 'rgba(16,185,129,0.1)' },
                  { label: 'Good', range: '50-74', color: '#fbbf24', bg: 'rgba(245,158,11,0.1)' },
                  { label: 'Needs Work', range: '0-49', color: '#f87171', bg: 'rgba(239,68,68,0.1)' },
                ].map(({ label, range, color, bg }) => (
                  <div key={label} className="rounded-xl p-3 text-center" style={{ background: bg }}>
                    <div className="text-xs font-bold" style={{ color }}>{label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{range}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <Target className="w-14 h-14 text-slate-700" />
              <p className="text-slate-500 text-sm">Apply to jobs to see your ATS score</p>
              <Link href="/jobs" className="btn-secondary text-xs mt-2">Browse Jobs</Link>
            </div>
          )}
        </div>

        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">Application Status</h3>
          <p className="text-xs text-slate-500 mb-4">Where your applications stand</p>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem' }} />
                <Bar dataKey="count" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-slate-500 text-sm">No applications yet</div>
          )}
        </div>
      </div>

      {recentScoreData.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-1">Recent ATS Scores by Job</h3>
          <p className="text-xs text-slate-500 mb-4">Compare your fit across applications</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={recentScoreData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="job" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem' }} />
              <Bar dataKey="ats" name="ATS Score" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              <Bar dataKey="skills" name="Skill Match" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.improvement_suggestions.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.15)' }}>
              <Lightbulb className="w-5 h-5 text-amber-400" />
            </div>
            <h3 className="font-bold">Improvement Suggestions</h3>
          </div>
          <div className="space-y-3">
            {data.improvement_suggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl"
                style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
                <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-slate-300">{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

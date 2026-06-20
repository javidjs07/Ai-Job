'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { jobsApi, Job } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Plus, MapPin, Briefcase, Clock, Users, Search, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_BADGE: Record<string, string> = {
  active: 'badge-green', draft: 'badge-gray', closed: 'badge-red', archived: 'badge-gray',
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const { user } = useAuthStore();
  const isRecruiter = user?.role === 'admin' || user?.role === 'recruiter';

  useEffect(() => {
    setLoading(true);
    const params: any = { page, page_size: 12 };
    if (statusFilter) params.status = statusFilter;
    jobsApi.list(params).then(res => { setJobs(res.items); setTotal(res.total); })
      .catch(() => toast.error('Failed to load jobs')).finally(() => setLoading(false));
  }, [page, statusFilter]);

  const filtered = search
    ? jobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()) || j.company?.toLowerCase().includes(search.toLowerCase()) || j.location?.toLowerCase().includes(search.toLowerCase()))
    : jobs;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
          <p className="text-slate-500 mt-1">{total} job{total !== 1 ? 's' : ''} available</p>
        </div>
        {isRecruiter && (
          <Link href="/jobs/create" className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Post a Job
          </Link>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jobs, companies, locations..." className="divi-input pl-9" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="divi-input w-auto">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-52 bg-white/5 rounded-2xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase className="w-14 h-14 mx-auto mb-4 text-slate-700" />
          <p className="font-semibold text-slate-400">No jobs found</p>
          {isRecruiter && <Link href="/jobs/create" className="mt-3 inline-block text-purple-400 hover:underline text-sm">Post your first job →</Link>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(job => (
            <div key={job.id} className="divi-card-solid p-5 flex flex-col animate-fade-up">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <Link href={`/jobs/${job.id}`} className="font-bold hover:text-purple-400 transition-colors line-clamp-1">{job.title}</Link>
                  {job.company && <p className="text-sm text-slate-500 mt-0.5">{job.company}</p>}
                </div>
                <span className={`badge ${STATUS_BADGE[job.status]} flex-shrink-0`}>{job.status}</span>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-3">
                {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>}
                {job.is_remote && <span className="flex items-center gap-1 text-emerald-400"><Globe className="w-3 h-3" />Remote</span>}
                {job.job_type && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.job_type}</span>}
                {job.experience_level && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.experience_level}</span>}
              </div>

              {job.required_skills && job.required_skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {job.required_skills.slice(0, 4).map(s => <span key={s} className="badge badge-purple">{s}</span>)}
                  {job.required_skills.length > 4 && <span className="badge badge-gray">+{job.required_skills.length - 4}</span>}
                </div>
              )}

              <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
                <div className="flex items-center gap-1 text-xs text-slate-500"><Clock className="w-3 h-3" />{new Date(job.created_at).toLocaleDateString()}</div>
                <div className="flex items-center gap-2">
                  {isRecruiter && <Link href={`/jobs/${job.id}/candidates`} className="btn-ghost text-xs px-3 py-1.5" style={{ background: 'rgba(255,255,255,0.04)' }}>Candidates</Link>}
                  <Link href={`/jobs/${job.id}`} className="btn-primary text-xs px-3 py-1.5">{isRecruiter ? 'Manage' : 'View & Apply'}</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {total > 12 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm disabled:opacity-40">Previous</button>
          <span className="text-sm text-slate-500 px-2">Page {page} of {Math.ceil(total / 12)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 12)} className="btn-secondary text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}

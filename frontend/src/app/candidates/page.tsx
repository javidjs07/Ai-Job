'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { resumesApi, Resume } from '@/lib/api';
import { Users, Search, Eye, FileText } from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  parsed: 'badge-green', uploaded: 'badge-amber', parsing: 'badge-blue', failed: 'badge-red',
};

export default function CandidatesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    resumesApi.list({ page, page_size: 15, status: statusFilter || undefined })
      .then(res => { setResumes(res.items); setTotal(res.total); })
      .catch(console.error).finally(() => setLoading(false));
  }, [page, statusFilter]);

  const filtered = search
    ? resumes.filter(r => r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.email?.toLowerCase().includes(search.toLowerCase()) || r.file_name.toLowerCase().includes(search.toLowerCase()))
    : resumes;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Candidates</h1>
          <p className="text-slate-500 mt-1">{total} candidate{total !== 1 ? 's' : ''} in database</p>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="divi-input pl-9" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="divi-input w-auto">
          <option value="">All Statuses</option>
          <option value="parsed">Parsed</option>
          <option value="uploaded">Uploaded</option>
          <option value="parsing">Parsing</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(8)].map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Users className="w-14 h-14 mx-auto mb-4 text-slate-700" />
          <p className="font-semibold text-slate-400">No candidates found</p>
        </div>
      ) : (
        <div className="divi-card-solid overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="divi-table">
              <thead><tr><th>Candidate</th><th>Experience</th><th>Status</th><th>Uploaded</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(resume => (
                  <tr key={resume.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
                          {(resume.full_name || resume.email || '?')[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{resume.full_name || resume.file_name}</p>
                          {resume.email && <p className="text-xs text-slate-500">{resume.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="text-slate-400">{resume.total_experience_years !== undefined ? `${resume.total_experience_years} yrs` : '—'}</td>
                    <td><span className={`badge ${STATUS_BADGE[resume.status]}`}>{resume.status}</span></td>
                    <td className="text-slate-500 text-xs">{new Date(resume.created_at).toLocaleDateString()}</td>
                    <td>
                      <Link href={`/resumes/${resume.id}`} className="btn-ghost text-xs inline-flex items-center gap-1.5" style={{ background: 'rgba(255,255,255,0.04)' }}>
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 15 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm disabled:opacity-40">Previous</button>
          <span className="text-sm text-slate-500 px-2">Page {page} of {Math.ceil(total / 15)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 15)} className="btn-secondary text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { jobsApi, scoringApi, RankedCandidate, Job } from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, ChevronUp, ChevronDown, RefreshCw, Target, CheckCircle, XCircle, Users } from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  applied: 'badge-blue', screening: 'badge-amber', shortlisted: 'badge-green',
  interview: 'badge-purple', offer: 'badge-blue', hired: 'badge-green',
  rejected: 'badge-red', withdrawn: 'badge-gray',
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return <span className="w-9 h-9 flex items-center justify-center rounded-full text-sm font-bold text-slate-400" style={{ background: 'rgba(255,255,255,0.05)' }}>#{rank}</span>;
}

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative w-14 h-14 flex-shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
        <circle cx="28" cy="28" r="22" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 22} strokeDashoffset={2 * Math.PI * 22 * (1 - score / 100)} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{score.toFixed(0)}</div>
    </div>
  );
}

export default function CandidatesPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<RankedCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [ranking, setRanking] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobData, rankData] = await Promise.all([jobsApi.get(id), jobsApi.rankings(id)]);
      setJob(jobData); setCandidates(rankData);
    } catch { toast.error('Failed to load candidates'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleRerank = async () => {
    setRanking(true);
    try { setCandidates(await scoringApi.rankCandidates(id)); toast.success('Rankings updated!'); }
    catch { toast.error('Failed to re-rank'); }
    finally { setRanking(false); }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="h-10 w-48 bg-white/5 rounded-xl animate-pulse" />
      {[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />)}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-xl transition-colors"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Candidate Rankings</h1>
          <p className="text-slate-500 text-sm">{job?.title} · {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} ranked</p>
        </div>
        <button onClick={handleRerank} disabled={ranking} className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${ranking ? 'animate-spin' : ''}`} />Re-rank
        </button>
      </div>

      {candidates.length === 0 ? (
        <div className="text-center py-20">
          <Users className="w-14 h-14 mx-auto mb-4 text-slate-700" />
          <p className="font-semibold text-slate-400">No candidates ranked yet</p>
          <p className="text-sm text-slate-600 mt-1">Candidates will appear here after they apply</p>
        </div>
      ) : (
        <div className="space-y-3">
          {candidates.map(c => {
            const open = expanded === c.resume_id;
            const status = c.application_status;
            return (
              <div key={c.resume_id} className={`divi-card-solid transition-all ${open ? 'ring-1 ring-purple-500/40' : ''}`}>
                <div className="p-5 flex items-center gap-4 cursor-pointer" onClick={() => setExpanded(open ? null : c.resume_id)}>
                  <RankBadge rank={c.rank} />
                  <ScoreCircle score={c.ats_score} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold">{c.candidate_name || 'Unknown'}</span>
                      {status && <span className={`badge ${STATUS_BADGE[status] || 'badge-gray'}`}>{status}</span>}
                    </div>
                    <p className="text-sm text-slate-500 truncate">{c.candidate_email}</p>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                      <span>Skills: <span className="font-semibold text-slate-300">{c.skill_match_score.toFixed(0)}%</span></span>
                      <span>Experience: <span className="font-semibold text-slate-300">{c.experience_match_score.toFixed(0)}%</span></span>
                      <span>Education: <span className="font-semibold text-slate-300">{c.education_match_score.toFixed(0)}%</span></span>
                    </div>
                  </div>
                  {open ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                </div>

                {open && (
                  <div className="px-5 pb-5 pt-0 border-t border-white/5 space-y-4">
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      {c.matched_skills && c.matched_skills.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2"><CheckCircle className="w-4 h-4 text-emerald-400" /><span className="text-sm font-semibold">Matched ({c.matched_skills.length})</span></div>
                          <div className="flex flex-wrap gap-1.5">{c.matched_skills.map(s => <span key={s} className="badge badge-green">{s}</span>)}</div>
                        </div>
                      )}
                      {c.missing_skills && c.missing_skills.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2"><XCircle className="w-4 h-4 text-red-400" /><span className="text-sm font-semibold">Missing ({c.missing_skills.length})</span></div>
                          <div className="flex flex-wrap gap-1.5">{c.missing_skills.slice(0, 6).map(s => <span key={s} className="badge badge-red">{s}</span>)}</div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                      <button onClick={() => router.push(`/resumes/${c.resume_id}`)} className="btn-secondary text-sm">View Resume</button>
                      <button onClick={async () => { try { await scoringApi.generateFeedback(c.resume_id, id); toast.success('Recruiter report generated!'); } catch { toast.error('Failed to generate report'); } }}
                        className="btn-secondary text-sm" style={{ borderColor: 'rgba(124,58,237,0.4)', color: '#a78bfa' }}>
                        <Target className="w-4 h-4 inline mr-1.5" />Generate Report
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

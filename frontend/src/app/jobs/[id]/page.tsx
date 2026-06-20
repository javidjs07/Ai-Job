'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { jobsApi, resumesApi, scoringApi, Job, Resume, CandidateScore } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import {
  ArrowLeft, MapPin, Briefcase, Users, DollarSign, Globe, Clock,
  CheckCircle, Target, AlertCircle
} from 'lucide-react';

function ScoreBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">{label}</span>
        <span className="font-bold">{score.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, background: color }} />
      </div>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [job, setJob] = useState<Job | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [score, setScore] = useState<CandidateScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [scoring, setScoring] = useState(false);

  const isApplicant = user?.role === 'applicant';
  const isRecruiter = user?.role === 'admin' || user?.role === 'recruiter';

  useEffect(() => {
    (async () => {
      try {
        const jobData = await jobsApi.get(id);
        setJob(jobData);
        if (isApplicant) {
          const resumeData = await resumesApi.listMy({ page_size: 50 });
          const parsed = resumeData.items.filter(r => r.status === 'parsed');
          setResumes(parsed);
          if (parsed.length > 0) setSelectedResume(parsed[0].id);
        }
      } catch { toast.error('Failed to load job'); }
      finally { setLoading(false); }
    })();
  }, [id, isApplicant]);

  const handleCheckScore = async () => {
    if (!selectedResume) return toast.error('Select a resume first');
    setScoring(true);
    try { setScore(await scoringApi.score(selectedResume, id)); toast.success('ATS score calculated!'); }
    catch { toast.error('Failed to calculate score'); }
    finally { setScoring(false); }
  };

  const handleApply = async () => {
    if (!selectedResume) return toast.error('Select a resume first');
    setApplying(true);
    try {
      await jobsApi.applyToJob({ job_id: id, resume_id: selectedResume, cover_letter: coverLetter });
      toast.success('Application submitted! 🎉');
      router.push('/jobs');
    } catch (e: any) { toast.error(e?.response?.data?.detail || 'Failed to apply'); }
    finally { setApplying(false); }
  };

  if (loading) return <div className="max-w-4xl mx-auto space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />)}</div>;
  if (!job) return <div className="text-center py-20 text-slate-500">Job not found</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-xl transition-colors"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold tracking-tight truncate">{job.title}</h1>
          <p className="text-slate-500 text-sm">{job.company || 'Company'}</p>
        </div>
        {isRecruiter && <button onClick={() => router.push(`/jobs/${id}/candidates`)} className="btn-primary flex items-center gap-2 text-sm"><Users className="w-4 h-4" />View Candidates</button>}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="divi-card-solid p-6 animate-fade-up">
            <div className="flex flex-wrap gap-4 mb-5">
              {job.location && <div className="flex items-center gap-1.5 text-sm text-slate-400"><MapPin className="w-4 h-4" />{job.location}</div>}
              {job.is_remote && <div className="flex items-center gap-1.5 text-sm text-emerald-400"><Globe className="w-4 h-4" />Remote</div>}
              {job.job_type && <div className="flex items-center gap-1.5 text-sm text-slate-400"><Briefcase className="w-4 h-4" />{job.job_type}</div>}
              {job.experience_level && <div className="flex items-center gap-1.5 text-sm text-slate-400"><Users className="w-4 h-4" />{job.experience_level}</div>}
              {(job.salary_min || job.salary_max) && (
                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                  <DollarSign className="w-4 h-4" />
                  {job.salary_min && job.salary_max ? `${job.salary_currency} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}` : job.salary_min ? `From ${job.salary_currency} ${job.salary_min.toLocaleString()}` : `Up to ${job.salary_currency} ${job.salary_max?.toLocaleString()}`}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-sm text-slate-400"><Clock className="w-4 h-4" />Posted {new Date(job.created_at).toLocaleDateString()}</div>
            </div>

            <div>
              <h3 className="font-bold mb-2">About this role</h3>
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>
            {job.requirements && <div className="mt-5 pt-5 border-t border-white/5"><h3 className="font-bold mb-2">Requirements</h3><p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">{job.requirements}</p></div>}
            {job.benefits && <div className="mt-5 pt-5 border-t border-white/5"><h3 className="font-bold mb-2">Benefits</h3><p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">{job.benefits}</p></div>}
          </div>

          {job.required_skills && job.required_skills.length > 0 && (
            <div className="divi-card-solid p-6 animate-fade-up">
              <h3 className="font-bold mb-3">Required Skills</h3>
              <div className="flex flex-wrap gap-2">{job.required_skills.map(s => <span key={s} className="badge badge-purple">{s}</span>)}</div>
              {job.preferred_skills && job.preferred_skills.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Nice to Have</h4>
                  <div className="flex flex-wrap gap-2">{job.preferred_skills.map(s => <span key={s} className="badge badge-gray">{s}</span>)}</div>
                </div>
              )}
            </div>
          )}
        </div>

        {isApplicant && (
          <div className="space-y-4">
            <div className="divi-card p-5 sticky top-20 animate-fade-up">
              <h3 className="font-bold mb-4">Apply to this Job</h3>
              {resumes.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-slate-500 mb-3">Upload a parsed resume to apply</p>
                  <button onClick={() => router.push('/resumes')} className="btn-primary w-full text-sm">Upload Resume</button>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Resume</label>
                    <select value={selectedResume} onChange={e => { setSelectedResume(e.target.value); setScore(null); }} className="divi-input">
                      {resumes.map(r => <option key={r.id} value={r.id}>{r.full_name || r.file_name}</option>)}
                    </select>
                  </div>

                  <button onClick={handleCheckScore} disabled={scoring || !selectedResume} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm mb-3" style={{ borderColor: 'rgba(124,58,237,0.4)', color: '#a78bfa' }}>
                    {scoring ? (<><div className="w-4 h-4 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" /> Calculating...</>) : (<><Target className="w-4 h-4" /> Check ATS Score</>)}
                  </button>

                  {score && (
                    <div className="mb-4 p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">ATS Score</span>
                        <span className="text-2xl font-extrabold" style={{ color: score.ats_score >= 75 ? '#34d399' : score.ats_score >= 50 ? '#fbbf24' : '#f87171' }}>{score.ats_score.toFixed(0)}%</span>
                      </div>
                      <ScoreBar label="Skills Match" score={score.skill_match_score} color="linear-gradient(90deg,#7c3aed,#a78bfa)" />
                      <ScoreBar label="Experience" score={score.experience_match_score} color="linear-gradient(90deg,#10b981,#34d399)" />
                      <ScoreBar label="Keywords" score={score.keyword_match_score} color="linear-gradient(90deg,#f59e0b,#fbbf24)" />
                      {score.missing_skills && score.missing_skills.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3 text-red-400" />Missing Skills</p>
                          <div className="flex flex-wrap gap-1">{score.missing_skills.slice(0, 3).map(s => <span key={s} className="badge badge-red">{s}</span>)}</div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Cover Letter (optional)</label>
                    <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} rows={4} placeholder="Tell the hiring team why you're a great fit..." className="divi-input resize-none" />
                  </div>

                  <button onClick={handleApply} disabled={applying || !selectedResume} className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3">
                    {applying ? (<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>) : (<><CheckCircle className="w-4 h-4" /> Apply Now</>)}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

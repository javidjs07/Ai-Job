'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { resumesApi, ResumeDetail } from '@/lib/api';
import {
  ArrowLeft, Mail, Phone, MapPin, Linkedin, Github, Globe,
  Briefcase, GraduationCap, Award, Code, Star, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';

function Pill({ children, tone = 'purple' }: { children: React.ReactNode; tone?: 'purple' | 'gray' | 'green' }) {
  const map = {
    purple: 'badge-purple', gray: 'badge-gray', green: 'badge-green',
  };
  return <span className={`badge ${map[tone]}`}>{children}</span>;
}

export default function ResumeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [resume, setResume] = useState<ResumeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumesApi.get(id).then(setResume).catch(() => toast.error('Failed to load resume')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-4">
      {[...Array(5)].map((_, i) => <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />)}
    </div>
  );
  if (!resume) return (
    <div className="text-center py-20">
      <p className="text-slate-500">Resume not found</p>
      <button onClick={() => router.back()} className="mt-4 text-purple-400 hover:underline">Go back</button>
    </div>
  );

  const formatDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';

  const skillsByCategory = resume.skills.reduce((acc: Record<string, string[]>, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill.name);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{resume.full_name || resume.file_name}</h1>
          <p className="text-slate-500 text-sm">{resume.file_name} · {resume.status}</p>
        </div>
      </div>

      {/* Contact card */}
      <div className="divi-card p-6 animate-fade-up">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
            {(resume.full_name || resume.email || '?')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {resume.full_name && <h2 className="text-xl font-bold">{resume.full_name}</h2>}
            {resume.total_experience_years !== undefined && (
              <p className="text-slate-500 text-sm">{resume.total_experience_years} years of experience</p>
            )}
            <div className="flex flex-wrap gap-3 mt-3">
              {resume.email && <a href={`mailto:${resume.email}`} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"><Mail className="w-4 h-4" />{resume.email}</a>}
              {resume.phone && <span className="flex items-center gap-1.5 text-sm text-slate-400"><Phone className="w-4 h-4" />{resume.phone}</span>}
              {resume.location && <span className="flex items-center gap-1.5 text-sm text-slate-400"><MapPin className="w-4 h-4" />{resume.location}</span>}
              {resume.linkedin_url && <a href={resume.linkedin_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-sky-400 hover:underline"><Linkedin className="w-4 h-4" />LinkedIn</a>}
              {resume.github_url && <a href={resume.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"><Github className="w-4 h-4" />GitHub</a>}
            </div>
          </div>
        </div>
        {resume.summary && <div className="mt-4 pt-4 border-t border-white/5"><p className="text-sm text-slate-400 leading-relaxed">{resume.summary}</p></div>}
      </div>

      {/* Skills */}
      {resume.skills.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)' }}><Star className="w-4 h-4 text-purple-400" /></div>
            <h3 className="font-bold">Skills</h3>
            <span className="text-xs text-slate-500">({resume.skills.length} total)</span>
          </div>
          <div className="space-y-4">
            {Object.entries(skillsByCategory).map(([cat, skills]) => (
              <div key={cat}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{cat}</p>
                <div className="flex flex-wrap gap-2">{skills.map(s => <Pill key={s}>{s}</Pill>)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {resume.experiences.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(14,165,233,0.15)' }}><Briefcase className="w-4 h-4 text-sky-400" /></div>
            <h3 className="font-bold">Experience</h3>
          </div>
          <div className="space-y-5">
            {resume.experiences.map((exp, i) => (
              <div key={exp.id} className={i > 0 ? 'pt-5 border-t border-white/5' : ''}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h4 className="font-semibold">{exp.title}</h4>
                    <p className="text-slate-500 text-sm">{exp.company}{exp.location ? ` · ${exp.location}` : ''}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-1 text-xs text-slate-500"><Calendar className="w-3 h-3" />{formatDate(exp.start_date)} — {exp.is_current ? 'Present' : formatDate(exp.end_date)}</div>
                    {exp.duration_months && <p className="text-xs text-slate-600 mt-0.5">{exp.duration_months >= 12 ? `${(exp.duration_months / 12).toFixed(1)} yrs` : `${exp.duration_months} mo`}</p>}
                  </div>
                </div>
                {exp.description && <p className="text-sm text-slate-400 mt-2 leading-relaxed">{exp.description}</p>}
                {exp.is_current && <div className="mt-2"><Pill tone="green">Current</Pill></div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {resume.educations.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)' }}><GraduationCap className="w-4 h-4 text-emerald-400" /></div>
            <h3 className="font-bold">Education</h3>
          </div>
          <div className="space-y-4">
            {resume.educations.map((edu, i) => (
              <div key={edu.id} className={i > 0 ? 'pt-4 border-t border-white/5' : ''}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h4 className="font-semibold">{edu.institution}</h4>
                    <p className="text-sm text-slate-500">{[edu.degree, edu.field_of_study].filter(Boolean).join(' in ')}</p>
                    {edu.gpa && <p className="text-xs text-slate-600 mt-0.5">GPA: {edu.gpa}</p>}
                  </div>
                  {(edu.start_date || edu.end_date) && <div className="text-xs text-slate-500 flex items-center gap-1 flex-shrink-0"><Calendar className="w-3 h-3" />{formatDate(edu.start_date)}{edu.end_date ? ` — ${formatDate(edu.end_date)}` : ''}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {resume.certifications.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.15)' }}><Award className="w-4 h-4 text-amber-400" /></div>
            <h3 className="font-bold">Certifications</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {resume.certifications.map(cert => (
              <div key={cert.id} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="font-medium text-sm">{cert.name}</p>
                {cert.issuing_organization && <p className="text-xs text-slate-500">{cert.issuing_organization}</p>}
                {cert.issue_date && <p className="text-xs text-slate-600">{formatDate(cert.issue_date)}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {resume.projects.length > 0 && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(236,72,153,0.15)' }}><Code className="w-4 h-4 text-pink-400" /></div>
            <h3 className="font-bold">Projects</h3>
          </div>
          <div className="space-y-4">
            {resume.projects.map((proj, i) => (
              <div key={proj.id} className={i > 0 ? 'pt-4 border-t border-white/5' : ''}>
                <div className="flex items-start justify-between gap-4">
                  <h4 className="font-semibold">{proj.name}</h4>
                  <div className="flex items-center gap-2">
                    {proj.github_url && <a href={proj.github_url} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white"><Github className="w-4 h-4" /></a>}
                    {proj.url && <a href={proj.url} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white"><Globe className="w-4 h-4" /></a>}
                  </div>
                </div>
                {proj.description && <p className="text-sm text-slate-400 mt-1">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">{proj.technologies.map(t => <Pill key={t} tone="gray">{t}</Pill>)}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

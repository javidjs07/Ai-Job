'use client';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { Upload, FileText, Trash2, RefreshCw, CheckCircle, Clock, XCircle, Eye, Sparkles } from 'lucide-react';
import { resumesApi, Resume } from '@/lib/api';
import Link from 'next/link';

const STATUS_CONFIG = {
  uploaded: { icon: Clock, badge: 'badge-amber', label: 'Uploaded' },
  parsing: { icon: RefreshCw, badge: 'badge-blue', label: 'Parsing' },
  parsed: { icon: CheckCircle, badge: 'badge-green', label: 'Parsed' },
  failed: { icon: XCircle, badge: 'badge-red', label: 'Failed' },
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ResumesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await resumesApi.listMy({ page, page_size: 12 });
      setResumes(res.items); setTotal(res.total);
    } catch { toast.error('Failed to load resumes'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchResumes(); }, [page]);

  const onDrop = useCallback(async (files: File[]) => {
    if (!files.length) return;
    setUploading(true); setProgress(0);
    const fd = new FormData(); fd.append('file', files[0]);
    try {
      const resume = await resumesApi.upload(fd, setProgress);
      toast.success('Resume uploaded! AI is analyzing...');
      setResumes(prev => [resume, ...prev]); setTotal(prev => prev + 1);
    } catch (e: any) { toast.error(e?.response?.data?.detail || 'Upload failed'); }
    finally { setUploading(false); setProgress(0); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1, maxSize: 10 * 1024 * 1024,
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this resume?')) return;
    try {
      await resumesApi.delete(id);
      toast.success('Resume deleted');
      setResumes(prev => prev.filter(r => r.id !== id)); setTotal(prev => prev - 1);
    } catch { toast.error('Failed to delete'); }
  };

  const handleReparse = async (id: string) => {
    try { await resumesApi.parse(id); toast.success('Re-parsing started'); fetchResumes(); }
    catch { toast.error('Failed to trigger parsing'); }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resumes</h1>
          <p className="text-slate-500 mt-1">{total} resume{total !== 1 ? 's' : ''} uploaded</p>
        </div>
      </div>

      <div {...getRootProps()}
        className={`relative rounded-2xl p-10 text-center cursor-pointer transition-all border-2 border-dashed ${
          isDragActive ? 'border-purple-500 bg-purple-500/5' : 'border-white/10 hover:border-purple-500/40 hover:bg-white/[0.02]'
        }`}>
        <input {...getInputProps()} />
        {uploading ? (
          <div className="space-y-3">
            <div className="w-14 h-14 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto" />
            <p className="font-semibold">Uploading... {progress}%</p>
            <div className="w-56 h-2 rounded-full mx-auto overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #7c3aed, #4f46e5)' }} />
            </div>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: isDragActive ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)' }}>
              <Upload className={`w-7 h-7 ${isDragActive ? 'text-purple-400' : 'text-slate-500'}`} />
            </div>
            <p className="font-semibold text-lg mb-1">{isDragActive ? 'Drop your resume here' : 'Upload your resume'}</p>
            <p className="text-sm text-slate-500">Drag & drop or click to browse · PDF or DOCX up to 10MB</p>
            <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-purple-400">
              <Sparkles className="w-3.5 h-3.5" /> AI parsing starts automatically
            </div>
          </>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-44 bg-white/5 rounded-2xl animate-pulse" />)}
        </div>
      ) : resumes.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-14 h-14 mx-auto mb-4 text-slate-700" />
          <p className="font-semibold text-slate-400">No resumes yet</p>
          <p className="text-sm text-slate-600">Upload your first resume to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map((resume) => {
            const sc = STATUS_CONFIG[resume.status];
            const StatusIcon = sc.icon;
            return (
              <div key={resume.id} className="divi-card-solid p-5 animate-fade-up">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(124,58,237,0.15)' }}>
                      <FileText className="w-5 h-5 text-purple-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{resume.file_name}</p>
                      <p className="text-xs text-slate-500">{formatBytes(resume.file_size)}</p>
                    </div>
                  </div>
                  <span className={`badge ${sc.badge} flex items-center gap-1 flex-shrink-0`}>
                    <StatusIcon className={`w-3 h-3 ${resume.status === 'parsing' ? 'animate-spin' : ''}`} />{sc.label}
                  </span>
                </div>

                {resume.full_name && (
                  <div className="mb-3">
                    <p className="font-semibold">{resume.full_name}</p>
                    {resume.email && <p className="text-xs text-slate-500">{resume.email}</p>}
                    {resume.total_experience_years !== undefined && (
                      <p className="text-xs text-slate-500">{resume.total_experience_years} yrs experience</p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 mt-4">
                  <Link href={`/resumes/${resume.id}`} className="btn-secondary flex-1 flex items-center justify-center gap-1.5 text-xs py-2">
                    <Eye className="w-3.5 h-3.5" /> View
                  </Link>
                  {resume.status === 'failed' && (
                    <button onClick={() => handleReparse(resume.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors"
                      style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>
                      <RefreshCw className="w-3.5 h-3.5" /> Retry
                    </button>
                  )}
                  <button onClick={() => handleDelete(resume.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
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

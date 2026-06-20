'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { jobsApi, CreateJobData } from '@/lib/api';
import { ArrowLeft, Briefcase, Sparkles } from 'lucide-react';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  company: z.string().optional(),
  department: z.string().optional(),
  location: z.string().optional(),
  job_type: z.string().optional(),
  experience_level: z.string().optional(),
  salary_min: z.number().optional(),
  salary_max: z.number().optional(),
  salary_currency: z.string().default('USD'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  is_remote: z.boolean().default(false),
});
type FormData = z.infer<typeof schema>;

export default function CreateJobPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { salary_currency: 'USD', is_remote: false },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const job = await jobsApi.create(data as CreateJobData);
      toast.success('Job posted! AI is analyzing requirements...');
      router.push(`/jobs/${job.id}`);
    } catch (e: any) { toast.error(e?.response?.data?.detail || 'Failed to create job'); }
    finally { setIsLoading(false); }
  };

  const label = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2";
  const err = "text-red-400 text-xs mt-1.5";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-xl transition-colors"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Post a New Job</h1>
          <p className="text-slate-500 text-sm mt-0.5 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-purple-400" />AI auto-extracts required skills & keywords</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="divi-card-solid p-6 space-y-4 animate-fade-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)' }}><Briefcase className="w-4 h-4 text-purple-400" /></div>
            <h3 className="font-bold">Basic Information</h3>
          </div>

          <div>
            <label className={label}>Job Title *</label>
            <input {...register('title')} placeholder="Senior Software Engineer" className="divi-input" />
            {errors.title && <p className={err}>{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className={label}>Company</label><input {...register('company')} placeholder="Acme Corp" className="divi-input" /></div>
            <div><label className={label}>Department</label><input {...register('department')} placeholder="Engineering" className="divi-input" /></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className={label}>Location</label><input {...register('location')} placeholder="San Francisco, CA" className="divi-input" /></div>
            <div>
              <label className={label}>Job Type</label>
              <select {...register('job_type')} className="divi-input">
                <option value="">Select type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Experience Level</label>
              <select {...register('experience_level')} className="divi-input">
                <option value="">Select level</option>
                <option value="entry">Entry Level</option>
                <option value="junior">Junior</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
                <option value="principal">Principal</option>
              </select>
            </div>
            <div className="flex items-center gap-3 pt-7">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" {...register('is_remote')} className="sr-only peer" />
                <div className="w-11 h-6 rounded-full peer-checked:bg-purple-600 transition-colors relative" style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                </div>
              </label>
              <span className="text-sm font-medium">Remote Position</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div><label className={label}>Min Salary</label><input {...register('salary_min', { valueAsNumber: true })} type="number" placeholder="80000" className="divi-input" /></div>
            <div><label className={label}>Max Salary</label><input {...register('salary_max', { valueAsNumber: true })} type="number" placeholder="120000" className="divi-input" /></div>
            <div>
              <label className={label}>Currency</label>
              <select {...register('salary_currency')} className="divi-input">
                <option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="INR">INR</option><option value="CAD">CAD</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divi-card-solid p-6 space-y-4 animate-fade-up">
          <h3 className="font-bold">Job Description</h3>
          <div>
            <label className={label}>Description *</label>
            <textarea {...register('description')} rows={8} placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..." className="divi-input resize-none" />
            {errors.description && <p className={err}>{errors.description.message}</p>}
          </div>
          <div>
            <label className={label}>Requirements</label>
            <textarea {...register('requirements')} rows={6} placeholder="• 5+ years of experience with Python&#10;• Strong understanding of distributed systems&#10;• Experience with cloud platforms..." className="divi-input resize-none" />
          </div>
          <div>
            <label className={label}>Benefits</label>
            <textarea {...register('benefits')} rows={4} placeholder="• Competitive salary and equity&#10;• Health, dental, vision insurance..." className="divi-input resize-none" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isLoading} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3 text-sm">
            {isLoading ? (<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Posting & Analyzing...</>) : 'Post Job'}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary px-6 py-3 text-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
}

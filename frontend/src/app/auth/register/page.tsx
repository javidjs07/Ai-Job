'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Sparkles, Briefcase, User, ChevronRight, Check } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8).regex(/[A-Z]/, 'Need uppercase').regex(/[a-z]/, 'Need lowercase').regex(/\d/, 'Need number'),
  role: z.enum(['applicant', 'recruiter']),
});
type FormData = z.infer<typeof schema>;

const perks = [
  'AI-powered resume parsing',
  'Instant ATS score calculation',
  'Smart job matching',
  'Personalized improvement tips',
];

export default function RegisterPage() {
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuthStore();

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'applicant' },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await authApi.register(data);
      toast.success('Account created! 🎉');
      await login(data.email, data.password);
      const user = useAuthStore.getState().user;
      router.push(user?.role === 'applicant' ? '/dashboard/applicant' : '/dashboard/recruiter');
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(240 10% 3.9%)' }}>
      <div className="w-full max-w-5xl mx-auto flex items-center justify-center p-8">
        <div className="w-full grid lg:grid-cols-2 gap-12 items-center animate-fade-up">

          {/* Left info panel */}
          <div className="hidden lg:block">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">AI Jobz</span>
            </div>
            <h2 className="text-4xl font-extrabold mb-4 leading-tight">
              Join thousands<br />
              <span className="gradient-text">already hiring smarter</span>
            </h2>
            <p className="text-slate-500 mb-8">The AI platform that makes every hire a great hire.</p>
            <div className="space-y-3">
              {perks.map(p => (
                <div key={p} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)' }}>
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-sm text-slate-300">{p}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-600 mt-8">
              Developed by <span className="text-purple-400 font-semibold">Javid</span>
            </p>
          </div>

          {/* Register form */}
          <div className="divi-card p-8">
            <h3 className="text-2xl font-bold mb-1">Create account</h3>
            <p className="text-slate-500 text-sm mb-6">Get started with AI Jobz for free</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
                <input {...register('full_name')} placeholder="John Smith" className="divi-input" />
                {errors.full_name && <p className="text-red-400 text-xs mt-1">{errors.full_name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email</label>
                <input {...register('email')} type="email" placeholder="you@company.com" className="divi-input" />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              {/* Role selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">I am a...</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'applicant', icon: User, label: 'Job Seeker', desc: 'Find opportunities' },
                    { value: 'recruiter', icon: Briefcase, label: 'Recruiter', desc: 'Hire talent' },
                  ].map(opt => (
                    <label key={opt.value} className="cursor-pointer">
                      <input {...register('role')} type="radio" value={opt.value} className="sr-only" />
                      <div className={`p-4 rounded-xl transition-all ${selectedRole === opt.value
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-white/8 hover:border-white/15'} border`}>
                        <opt.icon className={`w-5 h-5 mb-2 ${selectedRole === opt.value ? 'text-purple-400' : 'text-slate-500'}`} />
                        <p className="font-semibold text-sm">{opt.label}</p>
                        <p className="text-xs text-slate-500">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <input {...register('password')} type={showPw ? 'text' : 'password'}
                    placeholder="Min. 8 characters" className="divi-input pr-11" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm mt-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</>
                ) : (<>Create Account <ChevronRight className="w-4 h-4" /></>)}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-white/5 text-center">
              <p className="text-slate-500 text-sm">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-purple-400 font-semibold hover:text-purple-300">Sign in →</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

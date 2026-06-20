'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Zap, Brain, Users, TrendingUp, ChevronRight, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

const features = [
  { icon: Brain, label: 'AI-Powered Matching', desc: 'NLP-based resume analysis' },
  { icon: TrendingUp, label: 'ATS Scoring', desc: 'Instant candidate ranking' },
  { icon: Users, label: 'Team Collaboration', desc: 'Multi-recruiter workspace' },
  { icon: Zap, label: 'Real-time Insights', desc: 'Live hiring analytics' },
];

export default function LoginPage() {
  const [showPw, setShowPw] = useState(false);
  const { login, isLoading } = useAuthStore();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      const user = useAuthStore.getState().user;
      toast.success(`Welcome back, ${user?.full_name?.split(' ')[0]}! 🎉`);
      router.push(user?.role === 'applicant' ? '/dashboard/applicant' : '/dashboard/recruiter');
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — Branding Panel */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden flex-col justify-between p-12"
        style={{
          background: 'linear-gradient(135deg, #0f0a1e 0%, #1a0533 40%, #0d1117 100%)',
        }}>
        {/* Animated orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #0ea5e9, transparent)' }} />
        <div className="absolute top-[40%] right-[10%] w-[200px] h-[200px] rounded-full opacity-10 blur-2xl"
          style={{ background: 'radial-gradient(circle, #10b981, transparent)' }} />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">AI Jobz</span>
          </div>
        </div>

        {/* Hero */}
        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', color: '#a78bfa' }}>
            <Zap className="w-3 h-3" /> AI-Powered Hiring Platform
          </div>
          <h1 className="text-5xl font-extrabold text-white leading-tight mb-4">
            Hire Smarter.<br />
            <span className="gradient-text">Move Faster.</span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 leading-relaxed">
            The most advanced AI recruiting platform. Screen hundreds of resumes in seconds, rank candidates automatically, and make data-driven hiring decisions.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4" style={{ color: '#a78bfa' }} />
                  <span className="text-sm font-semibold text-white">{label}</span>
                </div>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <div className="flex items-center gap-6 text-xs text-slate-600">
            <span>© 2024 AI Jobz</span>
            <span>Developed by <span className="text-purple-400 font-semibold">Javid</span></span>
          </div>
        </div>
      </div>

      {/* Right — Login Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8"
        style={{ background: 'hsl(240 10% 3.9%)' }}>
        <div className="w-full max-w-md animate-fade-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold">AI Jobz</span>
          </div>

          <h2 className="text-3xl font-bold mb-1 text-white">Welcome back</h2>
          <p className="text-slate-500 mb-8 text-sm">Sign in to your AI Jobz account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <input {...register('email')} type="email" placeholder="you@company.com"
                className="divi-input" autoComplete="email" />
              {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
                <Link href="/auth/forgot-password" className="text-xs text-purple-400 hover:text-purple-300 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input {...register('password')} type={showPw ? 'text' : 'password'}
                  placeholder="••••••••" className="divi-input pr-11" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm mt-2">
              {isLoading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
              ) : (
                <>Sign In <ChevronRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/5 text-center">
            <p className="text-slate-500 text-sm">
              Don&apos;t have an account?{' '}
              <Link href="/auth/register" className="text-purple-400 font-semibold hover:text-purple-300 transition-colors">
                Create account →
              </Link>
            </p>
          </div>

          {/* Demo creds */}
          <div className="mt-4 p-4 rounded-xl text-xs"
            style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <p className="font-semibold text-purple-400 mb-2 flex items-center gap-1.5">
              <Zap className="w-3 h-3" /> Demo Credentials
            </p>
            <div className="space-y-1 text-slate-400 font-mono">
              <div>admin@aijobz.com / Admin@123456</div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-600 mt-6">
            Developed by <span className="text-purple-400 font-semibold">Javid</span>
          </p>
        </div>
      </div>
    </div>
  );
}

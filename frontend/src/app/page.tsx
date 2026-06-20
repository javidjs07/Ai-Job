'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      router.push(user.role === 'applicant' ? '/dashboard/applicant' : '/dashboard/recruiter');
    } else {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      if (!token) router.push('/auth/login');
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(240 10% 3.9%)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center animate-pulse-glow"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <p className="text-slate-500 text-sm">Loading AI Jobz...</p>
      </div>
    </div>
  );
}

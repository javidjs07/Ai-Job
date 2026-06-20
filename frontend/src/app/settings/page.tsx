'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { User, Shield, Save, Mail, Phone, FileText as Bio } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { usersApi, authApi } from '@/lib/api';

const profileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  bio: z.string().optional(),
});
const passwordSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8).regex(/[A-Z]/).regex(/[a-z]/).regex(/\d/),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const { register: regProfile, handleSubmit: submitProfile, reset: resetProfile, formState: { errors: profileErrors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: user?.full_name || '', phone: user?.phone || '', bio: user?.bio || '' },
  });
  const { register: regPassword, handleSubmit: submitPassword, reset: resetPassword, formState: { errors: passErrors } } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  useEffect(() => { if (user) resetProfile({ full_name: user.full_name, phone: user.phone || '', bio: user.bio || '' }); }, [user]);

  const onSaveProfile = async (data: ProfileForm) => {
    setSavingProfile(true);
    try { setUser(await usersApi.updateMe(data)); toast.success('Profile updated'); }
    catch { toast.error('Failed to update profile'); }
    finally { setSavingProfile(false); }
  };

  const onChangePassword = async (data: PasswordForm) => {
    setSavingPassword(true);
    try { await authApi.changePassword(data.current_password, data.new_password); toast.success('Password changed successfully'); resetPassword(); }
    catch (error: any) { toast.error(error?.response?.data?.detail || 'Failed to change password'); }
    finally { setSavingPassword(false); }
  };

  const label = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2";
  const tabs = [{ id: 'profile', label: 'Profile', icon: User }, { id: 'security', label: 'Security', icon: Shield }];

  if (!user) return <div className="max-w-3xl mx-auto"><div className="h-64 bg-white/5 rounded-2xl animate-pulse" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your account preferences</p>
      </div>

      <div className="flex gap-2 p-1 rounded-xl w-fit" style={{ background: 'rgba(255,255,255,0.04)' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t.id ? 'text-white' : 'text-slate-500 hover:text-slate-300'
            }`}
            style={activeTab === t.id ? { background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' } : {}}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
              {user.full_name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-lg">{user.full_name}</p>
              <p className="text-sm text-slate-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{user.email}</p>
              <span className="badge badge-purple mt-1 capitalize">{user.role}</span>
            </div>
          </div>

          <form onSubmit={submitProfile(onSaveProfile)} className="space-y-4">
            <div>
              <label className={label}>Full Name</label>
              <input {...regProfile('full_name')} className="divi-input" />
              {profileErrors.full_name && <p className="text-red-400 text-xs mt-1">{profileErrors.full_name.message}</p>}
            </div>
            <div>
              <label className={label}><Phone className="w-3 h-3 inline mr-1" />Phone</label>
              <input {...regProfile('phone')} placeholder="+1 (555) 000-0000" className="divi-input" />
            </div>
            <div>
              <label className={label}><Bio className="w-3 h-3 inline mr-1" />Bio</label>
              <textarea {...regProfile('bio')} rows={4} placeholder="Tell us about yourself..." className="divi-input resize-none" />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2 text-sm">
              {savingProfile ? (<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>) : (<><Save className="w-4 h-4" /> Save Changes</>)}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="divi-card-solid p-6 animate-fade-up">
          <h3 className="font-bold mb-4">Change Password</h3>
          <form onSubmit={submitPassword(onChangePassword)} className="space-y-4">
            <div>
              <label className={label}>Current Password</label>
              <input {...regPassword('current_password')} type="password" className="divi-input" />
              {passErrors.current_password && <p className="text-red-400 text-xs mt-1">{passErrors.current_password.message}</p>}
            </div>
            <div>
              <label className={label}>New Password</label>
              <input {...regPassword('new_password')} type="password" className="divi-input" />
              {passErrors.new_password && <p className="text-red-400 text-xs mt-1">{passErrors.new_password.message}</p>}
              <p className="text-xs text-slate-600 mt-1">Min 8 characters, with uppercase, lowercase, and a number</p>
            </div>
            <div>
              <label className={label}>Confirm New Password</label>
              <input {...regPassword('confirm_password')} type="password" className="divi-input" />
              {passErrors.confirm_password && <p className="text-red-400 text-xs mt-1">{passErrors.confirm_password.message}</p>}
            </div>
            <button type="submit" disabled={savingPassword} className="btn-primary flex items-center gap-2 text-sm">
              {savingPassword ? (<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Updating...</>) : (<><Shield className="w-4 h-4" /> Update Password</>)}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

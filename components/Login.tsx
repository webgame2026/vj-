
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { SchoolData } from '../types';

interface LoginProps {
  schoolData: SchoolData;
  updateSchoolData: (newData: Partial<SchoolData>) => Promise<void>;
}

const Login: React.FC<LoginProps> = ({ schoolData, updateSchoolData }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  
  // Recovery States
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Primary check: Institutional JSON Credentials
      const isJsonMatch = email === schoolData.adminUsername && password === schoolData.adminPassword;
      
      // Also attempt Supabase Auth for session creation
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (authError && !isJsonMatch) throw authError;

      if (data.session || isJsonMatch) {
        navigate('/admin');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (resetCode !== schoolData.adminResetCode) {
      setError('Invalid Master Reset Code. Please contact system owner.');
      setLoading(false);
      return;
    }

    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters long.');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      await updateSchoolData({ adminPassword: newPassword });
      setSuccessMsg('Password updated successfully. You can now login.');
      setTimeout(() => {
        setMode('login');
        setSuccessMsg('');
        setPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setResetCode('');
      }, 2500);
    } catch (err) {
      setError('Failed to update cloud settings. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const logoShapeRadius = schoolData.logoShape === 'circle' ? '50%' : schoolData.logoShape === 'rounded' ? '25px' : '0px';

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-[50px] p-12 md:p-16 shadow-2xl border border-slate-100 dark:border-slate-800">
        <div className="text-center mb-12">
            <div 
              className="bg-white mx-auto mb-6 flex items-center justify-center border-4 border-slate-100 shadow-xl overflow-hidden transition-all duration-500"
              style={{ 
                width: `${schoolData.logoSize || 112}px`, 
                height: `${schoolData.logoSize || 112}px`,
                borderRadius: logoShapeRadius
              }}
            >
                <img 
                  src={schoolData.logoUrl} 
                  className="w-full h-full" 
                  style={{ 
                    objectFit: schoolData.logoFit || 'contain',
                    padding: `${schoolData.logoPadding || 0}px` 
                  }}
                  alt="Logo" 
                />
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
              {mode === 'login' ? 'Admin Login' : 'Account Recovery'}
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
              {mode === 'login' ? 'Institutional Cloud Access' : 'Security Key Verification'}
            </p>
        </div>
        
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Official Username/Email</label>
              <input 
                type="text" 
                className="w-full p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@school.com"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-2">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Secure Password</label>
                <button 
                  type="button" 
                  onClick={() => setMode('forgot')}
                  className="text-[9px] font-black text-blue-500 uppercase hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <input 
                type="password" 
                className="w-full p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            
            {error && (
              <div className="bg-red-50 text-red-500 p-4 rounded-xl text-[10px] font-black text-center uppercase tracking-widest border border-red-100">
                  {error}
              </div>
            )}
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-blue-600 transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Enter Dashboard'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRecovery} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Master Reset Code</label>
              <input 
                type="text" 
                className="w-full p-4 bg-amber-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-amber-500 outline-none font-black text-amber-600 text-center tracking-[0.5em]"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="XXXXXX"
                required
              />
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Set New Password</label>
                <input 
                  type="password" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  required
                />
              </div>
              <div className="space-y-2">
                <input 
                  type="password" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-500 p-4 rounded-xl text-[10px] font-black text-center uppercase tracking-widest border border-red-100">
                  {error}
              </div>
            )}

            {successMsg && (
              <div className="bg-green-50 text-green-600 p-4 rounded-xl text-[10px] font-black text-center uppercase tracking-widest border border-green-100">
                  {successMsg}
              </div>
            )}

            <div className="flex gap-4">
              <button 
                type="button" 
                onClick={() => setMode('login')}
                className="flex-grow bg-slate-100 text-slate-500 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="flex-[2] bg-amber-500 text-white py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-amber-600 transition-all disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-10 text-center opacity-40">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
              Protected by Institution Master Key<br/>Authorized Personnel Only
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

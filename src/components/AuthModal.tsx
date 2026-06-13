import React, { useState } from 'react';
import { X, Sparkles, Mail, Lock, Shield, LogOut, Check, ChevronRight, User } from 'lucide-react';
import { authService, UserSession } from '../lib/supabaseClient';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSessionUpdated: (session: UserSession) => void;
  currentSession: UserSession;
}

export default function AuthModal({ isOpen, onClose, onSessionUpdated, currentSession }: AuthModalProps) {
  const [activeSegment, setActiveSegment] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessInfo(null);
    
    if (!email || !password) {
      setErrorMessage('Please completely fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('For security, the password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      if (activeSegment === 'login') {
        const { user, error } = await authService.signIn(email, password);
        if (error) {
          setErrorMessage(error);
        } else {
          setSuccessInfo(`Welcome back, ${user.email}! ✨`);
          setTimeout(() => {
            onSessionUpdated(authService.getCurrentSession());
            onClose();
          }, 1500);
        }
      } else {
        const { user, error } = await authService.signUp(email, password);
        if (error) {
          setErrorMessage(error);
        } else {
          setSuccessInfo('Account successfully registered! Proceeding to login... ✨');
          setTimeout(() => {
            onSessionUpdated(authService.getCurrentSession());
            onClose();
          }, 1500);
        }
      }
    } catch (err) {
      setErrorMessage('An unexpected authorization failure occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      onSessionUpdated({ email: null, role: null });
      setSuccessInfo('Logged out successfully.');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (e) {
      setErrorMessage('Logout session termination failed.');
    } finally {
      setLoading(false);
      setEmail('');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-110 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Container */}
      <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl relative border border-[#EAE3DC] overflow-hidden">
        
        {/* Close trigger */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LOGGED IN VIEW */}
        {currentSession.email ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-[#FAF6F2] text-[#B76E79] rounded-full flex items-center justify-center mx-auto border border-[#EAE3DC] select-none">
              {currentSession.role === 'admin' ? (
                <Shield className="w-6 h-6" />
              ) : (
                <User className="w-6 h-6" />
              )}
            </div>

            <div>
              <h3 className="text-base font-extrabold text-stone-900 uppercase tracking-wider font-sans">
                Active Atelier Account
              </h3>
              <p className="text-xs text-stone-500 font-mono mt-1 font-semibold">{currentSession.email}</p>
              <span className="inline-block mt-2.5 px-3 py-1 rounded-full bg-stone-100 text-[10px] font-mono font-bold uppercase tracking-widest text-[#B76E79]">
                Role: {currentSession.role?.toUpperCase()}
              </span>
            </div>

            {successInfo && (
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-mono font-semibold animate-pulse">
                {successInfo}
              </div>
            )}

            <div className="pt-4 flex flex-col gap-2">
              <button
                disabled={loading}
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2.5 py-3 bg-stone-950 text-white rounded-xl text-xs font-mono font-bold uppercase tracking-widest hover:bg-stone-850 cursor-pointer outline-none transition-all active:scale-95 disabled:opacity-50"
              >
                <LogOut className="w-4 h-4 text-[#B76E79]" />
                <span>Terminate Session (Sign Out)</span>
              </button>
              
              <button
                onClick={onClose}
                className="w-full py-2.5 border border-[#EAE3DC] text-stone-500 rounded-xl text-xs font-mono tracking-wider font-semibold hover:bg-stone-50 cursor-pointer outline-none transition-all"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          /* AUTH LOGIN/SIGNUP FORM GATE */
          <div className="space-y-4 pt-1">
            
            <div className="text-center select-none">
              <p className="text-[10px] text-[#B76E79] font-mono uppercase tracking-widest font-black flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 animate-pulse" />
                <span>AY Beauty Atelier Port</span>
              </p>
              <h3 className="text-lg font-black font-sans text-stone-950 uppercase mt-1 tracking-wider">
                {activeSegment === 'login' ? 'Vast Customer Login' : 'Create Customer Card'}
              </h3>
            </div>

            {/* Segment Controls Tab */}
            <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-xl select-none font-mono text-xs font-bold shrink-0">
              <button
                onClick={() => {
                  setActiveSegment('login');
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  activeSegment === 'login' ? 'bg-white text-stone-950 shadow-xs' : 'text-stone-500'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setActiveSegment('register');
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  activeSegment === 'register' ? 'bg-white text-stone-950 shadow-xs' : 'text-stone-500'
                }`}
              >
                Register Card
              </button>
            </div>

            {/* Error & Success Messages */}
            {errorMessage && (
              <div className="p-3 border border-red-100 bg-red-50 text-red-600 rounded-xl text-xs font-normal leading-relaxed text-left flex gap-1.5 items-start">
                <span className="shrink-0 font-bold mt-0.5">⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {successInfo && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-normal text-left flex gap-1.5 items-start animate-fade-in">
                <span className="shrink-0 font-bold mt-0.5">✨</span>
                <span>{successInfo}</span>
              </div>
            )}

            {/* Standard Login/Register Fields Form (Email and Password only) */}
            <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-widest text-[#B76E79] font-black flex items-center gap-1.5 select-none">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Address</span>
                </label>
                <input 
                  type="email"
                  required
                  placeholder="e.g., user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/80 transform transition-all font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-widest text-stone-500 font-extrabold flex items-center gap-1.5 select-none">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Passphrase Code</span>
                </label>
                <input 
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/80 transform transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 bg-stone-950 text-[#FAF6F2] hover:bg-stone-850 rounded-xl text-xs font-mono uppercase tracking-widest font-black cursor-pointer transform transition-all active:scale-95 shadow-md disabled:opacity-50"
              >
                {loading ? (
                  <span>Authenticating secure port...</span>
                ) : (
                  <>
                    <span>{activeSegment === 'login' ? 'Access Account' : 'Register Account Card'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Offline Sandbox Guide / Hints - Highly helpful for previewers! */}
            <div className="pt-3 border-t border-stone-100 bg-[#FAF9F6] p-3 rounded-2xl text-left select-none">
              <h5 className="text-[9px] font-mono font-black uppercase text-stone-400 tracking-wider">
                Storefront Simulation Portals
              </h5>
              <div className="space-y-1.5 mt-1.5 text-[10px] text-stone-500 font-light leading-snug">
                <p>
                  🔑 **Admin Access**: Log in with <code className="font-mono bg-stone-100 text-[#B76E79] px-1 rounded font-bold">admin@aybeauty.com</code> and passcode <code className="font-mono bg-stone-100 text-[#B76E79] px-1 rounded font-bold">admin123</code>.
                </p>
                <p>
                  🛍️ **Buyer Access**: Log in with <code className="font-mono bg-stone-100 text-stone-700 px-1 rounded font-semibold">buyer@aybeauty.com</code> and passcode <code className="font-mono bg-stone-100 text-stone-700 px-1 rounded font-semibold">password123</code>.
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

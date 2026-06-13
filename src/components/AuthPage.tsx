import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Mail, Lock, User, Phone, MapPin, ChevronLeft, 
  LogOut, Shield, CreditCard, Trophy, CheckCircle, Gift, ArrowRight 
} from 'lucide-react';
import { authService, dbService, UserSession } from '../lib/supabaseClient';

interface AuthPageProps {
  currentSession: UserSession;
  onSessionUpdated: (session: UserSession) => void;
  onBackToStore: () => void;
}

export default function AuthPage({ currentSession, onSessionUpdated, onBackToStore }: AuthPageProps) {
  // Views inside auth page: 'login', 'register' or 'profile' (if logged in)
  const [activeSegment, setActiveSegment] = useState<'login' | 'register'>('login');
  
  // Registration and Login form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration profile metadata
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [companyName, setCompanyName] = useState('');

  // Editing states (for logged-in Member Hub)
  const [editMode, setEditMode] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileCompany, setProfileCompany] = useState('');

  // Feedback states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);

  // Stats in Member Hub (Retrieved from global seed or customer profiling)
  const [userProfile, setUserProfile] = useState<{
    id: string;
    fullName: string;
    phone: string;
    address: string;
    city: string;
    companyName: string;
    tier: string;
    totalSpent: number;
    ordersCount: number;
  } | null>(null);

  // Automatically load or create profile statistics when logged in
  useEffect(() => {
    if (currentSession.email) {
      loadUserProfile();
    } else {
      setUserProfile(null);
    }
  }, [currentSession]);

  const loadUserProfile = async () => {
    const emailKey = currentSession.email?.toLowerCase();
    if (!emailKey) return;

    try {
      // Check if they have a specific profile card stored in localStorage
      const profileKey = `ay_profile_${emailKey}`;
      const saved = localStorage.getItem(profileKey);

      if (saved) {
        const parsed = JSON.parse(saved);
        setUserProfile(parsed);
        // Bind editing states
        setProfileName(parsed.fullName || '');
        setProfilePhone(parsed.phone || '');
        setProfileCity(parsed.city || '');
        setProfileAddress(parsed.address || '');
        setProfileCompany(parsed.companyName || '');
      } else {
        // Fallback default client setup matching email or create a new one
        const allCustomers = await dbService.getCustomers();
        const isAdminEmail = emailKey.includes('admin') || emailKey === 'davidabokunwa@gmail.com';
        const matchesDefault = allCustomers.find((c: any) => 
          c.fullName.toLowerCase().includes(emailKey.split('@')[0]) ||
          (isAdminEmail && c.id === 'c1') ||
          (emailKey.includes('buyer') && c.id === 'c3')
        );

        const freshProfile = {
          id: matchesDefault?.id || 'm_' + Date.now().toString().slice(-6),
          fullName: matchesDefault?.fullName || emailKey.split('@')[0].toUpperCase(),
          phone: matchesDefault?.phone || '',
          address: matchesDefault?.address || '',
          city: matchesDefault?.city || '',
          companyName: matchesDefault?.companyName || '',
          tier: matchesDefault?.tier || (isAdminEmail ? 'Senior Store Moderator' : 'VIP Retail Client'),
          totalSpent: matchesDefault?.totalSpent || (isAdminEmail ? 5000000 : 0),
          ordersCount: matchesDefault?.ordersCount || (isAdminEmail ? 22 : 0)
        };

        localStorage.setItem(profileKey, JSON.stringify(freshProfile));
        setUserProfile(freshProfile);

        setProfileName(freshProfile.fullName);
        setProfilePhone(freshProfile.phone);
        setProfileCity(freshProfile.city);
        setProfileAddress(freshProfile.address);
        setProfileCompany(freshProfile.companyName);
      }
    } catch (e) {
      console.warn('Error fetching B2B Client card profile:', e);
    }
  };

  // Submit Profile edits in Member Dashboard
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const emailKey = currentSession.email?.toLowerCase();
    if (!emailKey || !userProfile) return;

    setLoading(true);
    setErrorMessage(null);
    setSuccessInfo(null);

    try {
      const updated = {
        ...userProfile,
        fullName: profileName.trim(),
        phone: profilePhone.trim(),
        city: profileCity.trim(),
        address: profileAddress.trim(),
        companyName: profileCompany.trim()
      };

      const profileKey = `ay_profile_${emailKey}`;
      localStorage.setItem(profileKey, JSON.stringify(updated));
      setUserProfile(updated);

      // Async log to database collections if Supabase configured
      dbService.saveCustomer({
        id: updated.id,
        fullName: updated.fullName,
        phone: updated.phone,
        address: updated.address,
        city: updated.city,
        companyName: updated.companyName,
        tier: updated.tier,
        totalSpent: updated.totalSpent,
        ordersCount: updated.ordersCount
      }, false).catch(err => console.warn('Supabase profile sync warning:', err));

      setSuccessInfo('Account profile card updated successfully! Card is synchronized for fast checkout.');
      setEditMode(false);
    } catch (err) {
      setErrorMessage('Unable to synchronize profile.');
    } finally {
      setLoading(false);
    }
  };

  // Login / Registrations gate handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessInfo(null);

    if (!email || !password) {
      setErrorMessage('Please completely fill in all authorization credentials.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('For safety standards, passphrases must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      if (activeSegment === 'login') {
        const { user, error } = await authService.signIn(email, password);
        if (error) {
          setErrorMessage(error);
        } else {
          setSuccessInfo(`Security authorization verified. Welcome back, ${user.email}! ✨`);
          setTimeout(() => {
            onSessionUpdated(authService.getCurrentSession());
          }, 1200);
        }
      } else {
        // Register sequence
        const { user, error } = await authService.signUp(email, password);
        if (error) {
          setErrorMessage(error);
        } else {
          // If we have custom profiling, save details instantly
          const emailKey = email.toLowerCase();
          const profileKey = `ay_profile_${emailKey}`;
          const isAdminEmail = emailKey.includes('admin') || emailKey === 'davidabokunwa@gmail.com';
          const customProfile = {
            id: 'm_' + Date.now().toString().slice(-6),
            fullName: fullName.trim() || emailKey.split('@')[0].toUpperCase(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            companyName: companyName.trim(),
            tier: isAdminEmail ? 'Senior Store Moderator' : 'VIP Retail Client',
            totalSpent: 0,
            ordersCount: 0
          };

          localStorage.setItem(profileKey, JSON.stringify(customProfile));
          
          // Sync to db profiles
          dbService.saveCustomer(customProfile, true).catch(e => console.warn('Sync profiling failed:', e));

          setSuccessInfo('Account card registered! Session initiated successfully. ✨');
          
          setTimeout(() => {
            onSessionUpdated(authService.getCurrentSession());
          }, 1200);
        }
      }
    } catch (err) {
      setErrorMessage('Atelier system node refused connection.');
    } finally {
      setLoading(false);
    }
  };

  // Terminate member session
  const handleSignOut = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      onSessionUpdated({ email: null, role: null });
      setSuccessInfo('Member connection discharged safely.');
      setUserProfile(null);
      setEmail('');
      setPassword('');
      setFullName('');
      setPhone('');
      setCity('');
      setAddress('');
      setCompanyName('');
    } catch (e) {
      setErrorMessage('Session termination failure.');
    } finally {
      setLoading(false);
    }
  };

  // Helper formatting currency
  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  return (
    <div className="flex-grow min-h-[calc(100vh-80px)] bg-[#FAF9F6] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden z-10 selection:bg-rose-100 selection:text-[#B76E79]">
      
      {/* Dynamic Background branding accents */}
      <div className="absolute top-[20%] left-[-15%] w-[800px] h-[800px] rounded-full filter blur-[120px] bg-rose-50/40 pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full filter blur-[120px] bg-orange-50/35 pointer-events-none z-0" />

      <div className="max-w-6xl w-full mx-auto bg-white rounded-3xl overflow-hidden shadow-xl border border-[#EAE3DC] grid grid-cols-1 lg:grid-cols-12 min-h-[680px] z-10">
        
        {/* EDITORIAL COLUMN (Left pane on large, hidden on mobile) */}
        <div className="lg:col-span-5 bg-stone-950 p-8 sm:p-12 text-left flex flex-col justify-between relative overflow-hidden text-stone-200 select-none">
          <div className="absolute inset-0 opacity-15">
            <img 
              src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1000&q=80" 
              alt="editorial graphic" 
              className="w-full h-full object-cover grayscale"
            />
          </div>

          <div className="relative z-10">
            <button 
              onClick={onBackToStore}
              className="inline-flex items-center gap-2 text-[10px] font-mono font-bold tracking-widest uppercase text-stone-400 hover:text-white transition-all hover:-translate-x-1 cursor-pointer bg-stone-900/40 px-3.5 py-1.5 rounded-full border border-stone-800"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-[#B76E79]" />
              <span>Catalog Atelier</span>
            </button>
          </div>

          <div className="space-y-6 relative z-10 pt-16 lg:pt-0">
            <div className="inline-flex items-center gap-2 text-[9px] font-mono tracking-widest font-black uppercase text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
              <Sparkles className="w-3 h-3 text-[#B76E79] animate-pulse" />
              <span>AY Beauty Membership</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-display font-medium text-white tracking-snug leading-tight whitespace-pre-line">
              Reveal your {`\n`}pure botanical{`\n`}radiance & grace.
            </h2>

            <p className="text-stone-400 text-xs font-light leading-relaxed max-w-sm">
              Connecting professional makeup masters, local retail beauty enthusiasts, and premium global wholesale buyers into Lagos’ finest cosmetic dispatch.
            </p>
          </div>

          <div className="pt-10 border-t border-stone-900 text-[10px] font-mono text-stone-500 space-y-1 relative z-10">
            <p className="font-extrabold text-stone-400 uppercase tracking-widest text-[9px]">Nigeria distribution center</p>
            <p>100% Organically Cold-Compounded • Verified Safe Lab Certification</p>
          </div>
        </div>

        {/* ACTIVE CONTENT WORKSHOP (Right pane - handles authentication or user dashboard) */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-center min-h-[500px]">
          
          {currentSession.email ? (
            /* =======================================================
               LOGGED IN STATE / PREMIUM MEMBER DASHBOARD & PORTAL
               ======================================================= */
            <div className="space-y-8 text-left animate-fade-in w-full">
              
              {/* Profile Welcome Title Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
                <div>
                  <h3 className="text-xl font-serif font-black tracking-wide text-stone-950">
                    Atelier Member Hub
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">Welcome to your secure cosmetic distribution panel</p>
                </div>

                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-950 text-[10px] font-mono font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#B76E79]" />
                  <span>Sign Out</span>
                </button>
              </div>

              {successInfo && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold flex items-start gap-2.5 animate-pulse">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{successInfo}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-xs font-semibold flex items-start gap-2.5">
                  <span className="shrink-0 font-bold">⚠️</span>
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-7">
                
                {/* VIRTUAL MEMBER TIER CARD (Left card pane) */}
                <div className="md:col-span-5 space-y-5">
                  <div className="w-full aspect-[1.58/1] rounded-2xl bg-gradient-to-br from-stone-900 via-stone-900 to-stone-800 p-4 shrink-0 text-white relative overflow-hidden shadow-lg border border-stone-800 flex flex-col justify-between">
                    {/* Metallic golden background design chip */}
                    <div className="absolute -right-16 -top-16 w-36 h-36 bg-[#B76E79]/20 rounded-full blur-xl pointer-events-none" />
                    
                    <div className="flex justify-between items-start z-10">
                      <div>
                        <span className="text-[7px] font-mono uppercase tracking-widest text-[#B76E79] font-black block">Atelier Pass</span>
                        <span className="text-[10px] font-serif tracking-widest uppercase text-amber-500 font-extrabold block">
                          {userProfile?.tier || 'VIP Client'}
                        </span>
                      </div>
                      <Sparkles className="w-4 h-4 text-[#B76E79] animate-pulse" />
                    </div>

                    <div className="z-10 py-1.5 flex items-center gap-2">
                      <div className="w-7 h-5 rounded-sm bg-gradient-to-r from-amber-400/80 to-yellow-300/60 border border-amber-300 shadow-inner" />
                      <span className="text-[8px] font-mono tracking-widest text-stone-400 font-bold block uppercase">
                        NGA-PORTAL ACTIVE
                      </span>
                    </div>

                    <div className="flex justify-between items-end z-10">
                      <div>
                        <span className="block text-[11px] font-mono font-bold tracking-widest truncate max-w-[130px]" title={userProfile?.fullName}>
                          {userProfile?.fullName || 'VALUED VISITOR'}
                        </span>
                        <span className="block text-[8px] font-mono text-stone-500 font-bold leading-none mt-1">
                          ID: {userProfile?.id || 'M-xxxxxx'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[8px] font-mono text-stone-400 block uppercase font-semibold">Registered Port</span>
                        <span className="text-[9px] font-mono text-[#EAE3DC] font-bold tracking-tighter truncate max-w-[90px] block" title={currentSession.email || ''}>
                          {currentSession.email?.split('@')[0]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* MEMBERSHIP PERKS METRICS GRID */}
                  <div className="bg-[#FAF9F6] border border-[#EAE3DC] p-4 rounded-2xl space-y-3.5 divide-y divide-stone-200 text-stone-700">
                    <div className="flex items-center justify-between text-xs pb-2 font-mono select-none">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-stone-450">Verified Orders</span>
                      <span className="font-extrabold text-stone-900 bg-white border border-[#EAE3DC] px-2.5 py-0.5 rounded-full shadow-2xs text-[10px]">
                        {userProfile?.ordersCount || 0} Delivered
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 pb-2 font-mono">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-stone-450">Estimated Spent</span>
                      <span className="font-black text-stone-900 text-[11px]">
                        {formatPrice(userProfile?.totalSpent || 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 font-mono select-none">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-stone-450 font-black text-[#B76E79]">Perk Benefit</span>
                      <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-amber-500" />
                        <span>Free Ship Tier</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* EDIT OR READ ONLY PROFILE DETAILS FORM (Right info pane) */}
                <div className="md:col-span-7 bg-white p-5 rounded-2xl border border-stone-150">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xs font-mono uppercase tracking-widest font-black text-[#B76E79]">
                      Shipping Account Card
                    </h4>
                    
                    <button
                      type="button"
                      onClick={() => setEditMode(!editMode)}
                      className="text-[10px] font-mono tracking-widest uppercase font-extrabold text-[#B76E79] hover:underline cursor-pointer bg-stone-50 hover:bg-stone-100 px-3 py-1 rounded-sm border border-stone-200"
                    >
                      {editMode ? 'Cancel' : 'Edit Physical Card'}
                    </button>
                  </div>

                  {editMode ? (
                    /* EDIT TRANSITION PROFILE */
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase tracking-widest text-[#B76E79] font-black block">
                          Full Shipping Name
                        </label>
                        <input
                          type="text"
                          required
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono uppercase tracking-widest text-stone-500 font-extrabold block">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="e.g. +234 80"
                            value={profilePhone}
                            onChange={(e) => setProfilePhone(e.target.value)}
                            className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono uppercase tracking-widest text-stone-500 font-extrabold block">
                            City / Region
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Lekki, Lagos"
                            value={profileCity}
                            onChange={(e) => setProfileCity(e.target.value)}
                            className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase tracking-widest text-stone-500 font-extrabold block">
                          Delivery Street Address
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Fitted for home or salon dispatch"
                          value={profileAddress}
                          onChange={(e) => setProfileAddress(e.target.value)}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase tracking-widest text-stone-500 font-extrabold block">
                          Company / Wholesale Brand (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="For wholesale invoice billing"
                          value={profileCompany}
                          onChange={(e) => setProfileCompany(e.target.value)}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-stone-950 hover:bg-stone-850 text-white font-mono uppercase tracking-widest font-black text-xs rounded-xl cursor-pointer shadow transition-all active:scale-95 disabled:opacity-50"
                      >
                        {loading ? 'Saving securely...' : 'Save Shipping Card'}
                      </button>

                    </form>
                  ) : (
                    /* READ ONLY CARD PROFILE */
                    <div className="space-y-3.5 text-xs text-stone-600 font-sans">
                      
                      <div className="p-3 bg-[#FAF9F6] rounded-xl border border-stone-100 flex items-start gap-2.5">
                        <User className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-widest text-stone-400 leading-none">Full Name</p>
                          <p className="font-bold text-stone-900 mt-1">{userProfile?.fullName || 'Not Provided'}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="p-3 bg-[#FAF9F6] rounded-xl border border-stone-100 flex items-start gap-2.5">
                          <Phone className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-mono text-[9px] uppercase tracking-widest text-stone-400 leading-none">Mobile Phone</p>
                            <p className="font-mono font-bold text-stone-900 mt-1">{userProfile?.phone || 'Not Registered'}</p>
                          </div>
                        </div>

                        <div className="p-3 bg-[#FAF9F6] rounded-xl border border-stone-100 flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-mono text-[9px] uppercase tracking-widest text-stone-400 leading-none">City / State</p>
                            <p className="font-bold text-stone-900 mt-1">{userProfile?.city || 'Not Registered'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-[#FAF9F6] rounded-xl border border-stone-100 flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-widest text-stone-400 leading-none">Delivery Home Address</p>
                          <p className="font-sans font-medium text-stone-900 mt-1 leading-relaxed">
                            {userProfile?.address || 'Specify an address to pre-load Checkout instantly.'}
                          </p>
                        </div>
                      </div>

                      {userProfile?.companyName && (
                        <div className="p-3 bg-[#FAF9F6] rounded-xl border border-stone-100 flex items-start gap-2.5">
                          <Shield className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-mono text-[9px] uppercase tracking-widest text-stone-400 leading-none">Business / Salon Group Name</p>
                            <p className="font-bold text-stone-900 mt-1">{userProfile.companyName}</p>
                          </div>
                        </div>
                      )}

                      {!userProfile?.phone && (
                        <p className="text-[10px] text-amber-600 bg-amber-50 px-3.5 py-2.5 rounded-xl font-mono leading-snug">
                          💡 **Setup Tip**: Complete your Shipping address physical card details above to bypass manual keystrokes during rapid visual Cart Checkouts.
                        </p>
                      )}

                    </div>
                  )}

                </div>

              </div>

              {/* ACTION CALL UNLOCKS & NAVIGATION LINKS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-stone-100 select-none">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-stone-950 to-stone-850 text-white flex justify-between items-center group cursor-pointer" onClick={onBackToStore}>
                  <div>
                    <h5 className="font-serif text-sm font-bold">Launch Collection Shop</h5>
                    <p className="text-[10px] text-stone-300 font-sans mt-0.5">Instant delivery dispatch routes active</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#B76E79] group-hover:translate-x-1.5 transition-transform" />
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex justify-between items-center">
                  <div>
                    <h5 className="font-serif text-sm font-bold text-stone-900">Current Campaign Perks</h5>
                    <p className="text-[10px] text-stone-550 font-sans mt-0.5">Use code <code className="font-mono font-bold bg-white text-[#B76E79] px-1 rounded border">AYGLOW</code> on checkout</p>
                  </div>
                  <Gift className="w-5 h-5 text-[#B76E79]" />
                </div>
              </div>

            </div>
          ) : (
            /* =======================================================
               LOGGED OUT STATE / DEDICATED SIGN IN & REGISTRATION GATE
               ======================================================= */
            <div className="space-y-7 text-left w-full max-w-lg mx-auto">
              
              <div className="text-center select-none pb-2">
                <div className="inline-flex items-center gap-1.5 justify-center mb-1 bg-[#FAF6F2] px-3 py-1 rounded-full border border-stone-100">
                  <Sparkles className="w-3.5 h-3.5 text-[#B76E79] animate-pulse" />
                  <span className="text-[10px] text-stone-700 font-mono tracking-widest uppercase font-bold">Nigerian Dispatch Port</span>
                </div>
                <h3 className="text-2xl font-black font-sans text-stone-950 uppercase tracking-wide">
                  {activeSegment === 'login' ? 'Access Member Port' : 'Create Atelier Card'}
                </h3>
                <p className="text-stone-400 text-xs mt-1 leading-normal max-w-sm mx-auto">
                  {activeSegment === 'login' 
                    ? 'Log in to trace wholesale tiers, pre-fill addresses, and manage bookings' 
                    : 'Create a direct cosmetics B2B partner card or retail account'
                  }
                </p>
              </div>

              {/* High-Aesthetics Slide Segment Tab Selector */}
              <div className="grid grid-cols-2 p-1.5 bg-stone-100 rounded-2xl select-none font-mono text-xs font-bold gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSegment('login');
                    setErrorMessage(null);
                    setSuccessInfo(null);
                  }}
                  className={`py-3 rounded-xl transition-all cursor-pointer text-center ${
                    activeSegment === 'login' 
                      ? 'bg-white text-stone-950 shadow-md font-black' 
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSegment('register');
                    setErrorMessage(null);
                    setSuccessInfo(null);
                  }}
                  className={`py-3 rounded-xl transition-all cursor-pointer text-center ${
                    activeSegment === 'register' 
                      ? 'bg-white text-stone-950 shadow-md font-black' 
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Register Profile Card
                </button>
              </div>

              {/* Feedback messages */}
              {errorMessage && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-xs font-semibold leading-relaxed animate-fade-in">
                  <p>⚠️ {errorMessage}</p>
                </div>
              )}

              {successInfo && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold animate-fade-in">
                  <p>✨ {successInfo}</p>
                </div>
              )}

              {/* Authorization Fields Grid */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                
                {activeSegment === 'register' && (
                  /* ADDITIONAL FIELDS TRIGGER ON CARDS REGISTRATIONS */
                  <div className="space-y-4 animate-fade-in">
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#B76E79] font-black flex items-center gap-1.5 select-none">
                        <User className="w-3.5 h-3.5" />
                        <span>Full Name</span>
                      </label>
                      <input 
                        type="text"
                        required
                        placeholder="e.g. Florence Olamide"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-stone-505 font-extrabold flex items-center gap-1.5 select-none">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Phone Number</span>
                        </label>
                        <input 
                          type="tel"
                          required
                          placeholder="e.g. +234 80 111 2233"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-stone-505 font-extrabold flex items-center gap-1.5 select-none">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>City & State</span>
                        </label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Lekki, Lagos"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
                        />
                      </div>

                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-stone-505 font-extrabold flex items-center gap-1.5 select-none">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Full Billing Street Address</span>
                      </label>
                      <input 
                        type="text"
                        required
                        placeholder="Flat size, build number, physical street location"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-stone-505 font-extrabold flex items-center gap-1.5 select-none">
                        <Shield className="w-3.5 h-3.5" />
                        <span>Wholesale Company Name (Optional)</span>
                      </label>
                      <input 
                        type="text"
                        placeholder="e.g. Luxe Cosmetics Lagos"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
                      />
                    </div>

                  </div>
                )}

                {/* EMAIL AND PASSWORD REQUIRED FIELDS */}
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
                    className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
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
                    placeholder="Minimum 6 characters for security"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl px-3.5 py-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400/70"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-stone-950 hover:bg-stone-850 text-[#FAF6F2] rounded-xl text-xs font-mono uppercase tracking-widest font-black cursor-pointer shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    {loading ? (
                      <span>Synchronizing security credentials...</span>
                    ) : (
                      <>
                        <span>{activeSegment === 'login' ? 'Authenticate Secure Access' : 'Establish Member Profile'}</span>
                        <ArrowRight className="w-4 h-4 text-[#B76E79]" />
                      </>
                    )}
                  </button>
                </div>

              </form>

              {/* OFFLINE DESK SIMULATION INFO BOARD */}
              <div className="pt-4 border-t border-stone-150 bg-[#FAF9F6] p-4 rounded-2xl select-none">
                <span className="text-[9px] font-mono font-black uppercase text-amber-600 block mb-1">
                  Sandbox Active Developer Portals
                </span>
                <p className="text-[10px] text-stone-500 leading-normal mb-2">
                  Use the verified seed members below for deep simulation of the administrative and partner workspaces:
                </p>
                <div className="space-y-1.5 text-[10px] text-stone-600 font-mono">
                  <p>
                    👑 **Moderator (Admin)**: <code className="bg-stone-100 text-[#B76E79] px-1 rounded font-bold">admin@aybeauty.com</code> / <code className="bg-stone-100 text-stone-800 px-1 rounded font-bold">admin123</code>
                  </p>
                  <p>
                    🛍️ **Wholesale (Buyer)**: <code className="bg-stone-100 text-stone-700 px-1 rounded font-bold">buyer@aybeauty.com</code> / <code className="bg-stone-100 text-stone-700 px-1 rounded font-bold">password123</code>
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

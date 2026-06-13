import { useState, useEffect } from 'react';
import { ShoppingBag, Heart, Search, Sparkles, User, Shield, LogOut, ChevronDown } from 'lucide-react';

interface NavbarProps {
  wishlistCount: number;
  cartCount: number;
  cartTotal: number;
  onWishlistClick: () => void;
  onCartClick: () => void;
  onCategoryChange: (category: string | null) => void;
  activeCategory: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onAuthClick: () => void;
  currentSession: { email: string | null; role: 'admin' | 'buyer' | null };
  onAdminClick?: () => void;
  onSignOut?: () => void;
  products?: any[];
}

export default function Navbar({
  wishlistCount,
  cartCount,
  cartTotal,
  onWishlistClick,
  onCartClick,
  onCategoryChange,
  activeCategory,
  searchQuery,
  setSearchQuery,
  onAuthClick,
  currentSession,
  onAdminClick,
  onSignOut,
  products = [],
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profile, setProfile] = useState<{ fullName: string; tier: string } | null>(null);

  useEffect(() => {
    if (currentSession.email) {
      const emailKey = currentSession.email.toLowerCase();
      const profileKey = `ay_profile_${emailKey}`;
      try {
        const saved = localStorage.getItem(profileKey);
        if (saved) {
          setProfile(JSON.parse(saved));
        } else {
          setProfile({
            fullName: emailKey.split('@')[0].toUpperCase(),
            tier: (emailKey.includes('admin') || emailKey === 'davidabokunwa@gmail.com') ? 'Senior Store Moderator' : 'VIP Retail Client'
          });
        }
      } catch (e) {
        console.warn('Error reading profile in Navbar:', e);
      }
    } else {
      setProfile(null);
    }
  }, [currentSession]);

  const categories = products && products.length > 0 
    ? Array.from(new Set([
        'apparel', 'shoes', 'fragrance', 'beauty',
        ...products.map(p => p.category.toLowerCase())
      ])).filter(Boolean).map(cat => ({
        id: cat,
        label: cat.charAt(0).toUpperCase() + cat.slice(1)
      }))
    : [
        { id: 'apparel', label: 'Apparel' },
        { id: 'shoes', label: 'Shoes' },
        { id: 'fragrance', label: 'Fragrance' },
        { id: 'beauty', label: 'Beauty' },
      ];

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  return (
    <header id="app-navbar" className="sticky top-0 z-40 w-full bg-white/70 backdrop-blur-xl border-b border-[#EAE3DC]/60 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Brand Logo & Tagline */}
          <div className="flex-shrink-0 cursor-pointer" onClick={() => onCategoryChange(null)}>
            <div className="flex items-center gap-1.5 select-none">
              <span className="font-display text-2xl font-black tracking-widest text-stone-900">
                AY<span className="text-[#B76E79] font-sans font-medium text-lg ml-0.5">.</span>
              </span>
              <div className="hidden sm:block border-l border-stone-200 h-6 mx-2.5"></div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="font-sans text-[11px] font-black tracking-widest text-stone-550 uppercase">Boutique Store</span>
                <span className="text-[8px] text-[#B76E79] font-mono font-bold tracking-widest">THE ULTIMATE FINISHING TOUCH</span>
              </div>
            </div>
          </div>

          {/* Core Categories Header Selectors for Large Screens */}
          <nav className="hidden md:flex space-x-7 select-none">
            <button
              onClick={() => onCategoryChange(null)}
              className={`text-[11px] font-bold uppercase tracking-widest transition-all px-1.5 py-2 relative cursor-pointer ${
                activeCategory === null
                  ? 'text-stone-950 font-black border-b-2 border-stone-900 pb-1.5'
                  : 'text-stone-400 hover:text-stone-900'
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={`text-[11px] font-bold uppercase tracking-widest transition-all px-1.5 py-2 relative cursor-pointer ${
                  activeCategory === cat.id
                    ? 'text-stone-950 font-black border-b-2 border-stone-900 pb-1.5'
                    : 'text-stone-400 hover:text-stone-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </nav>

          {/* Premium Search Field */}
          <div className="hidden lg:flex items-center relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Search apparel, shoes, fragrance..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF9F5] rounded-full py-2 pl-9 pr-8 text-xs tracking-wider border border-[#EAE3DC] focus:bg-white focus:ring-1 focus:ring-stone-400 placeholder-stone-400 outline-none transition-all duration-300 font-sans"
            />
            <Search className="absolute left-3 w-3.5 h-3.5 text-stone-400" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 text-[9px] font-mono font-bold text-stone-400 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 px-1.5 py-0.5 rounded-sm uppercase cursor-pointer"
              >
                clear
              </button>
            )}
          </div>

          {/* User Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">

            {/* Profile / Authorization Trigger with Premium Dropdown */}
            {currentSession.email ? (
              <div className="relative z-50 flex items-center" id="navbar-profile-dropdown">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-1.5 p-1 rounded-full hover:bg-stone-55 transition-all cursor-pointer border border-[#EAE3DC]/50 shrink-0 select-none outline-none"
                  aria-label="User Profile Dropdown"
                >
                  {/* Styled Avatar */}
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#B76E79] to-amber-200 p-[1.5px]">
                    <div className="h-full w-full rounded-full bg-white flex items-center justify-center font-sans text-[10px] font-black tracking-tight text-[#B76E79]">
                      {profile?.fullName ? profile.fullName.slice(0, 2).toUpperCase() : currentSession.email.slice(0, 2).toUpperCase()}
                    </div>
                  </div>
                  <ChevronDown className={`w-3 h-3 text-stone-500 transition-transform hidden sm:block ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Card */}
                {dropdownOpen && (
                  <>
                    {/* Seamless Click away screen overlay */}
                    <div 
                      className="fixed inset-0 z-40 bg-transparent" 
                      onClick={() => setDropdownOpen(false)} 
                    />
                    
                    <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#EAE3DC] p-4 text-left z-50 animate-fade-in divide-y divide-stone-100 space-y-3 md:mr-0 mr-[-28px]">
                      
                      {/* Name Card and Active Session status info */}
                      <div className="pb-3 text-left">
                        <span className="text-[7.5px] font-mono uppercase tracking-widest text-[#B76E79] font-black block">Boutique Account</span>
                        <h4 className="font-sans text-xs font-bold text-stone-900 mt-1 truncate" title={profile?.fullName || currentSession.email.split('@')[0]}>
                          {profile?.fullName || currentSession.email.split('@')[0].toUpperCase()}
                        </h4>
                        <p className="text-[10px] text-stone-400 font-mono truncate lowercase font-light mt-0.5" title={currentSession.email}>
                          {currentSession.email}
                        </p>
                        
                        {/* Tier Badge inside dropdown */}
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-100 text-[8px] font-mono uppercase font-black tracking-wider text-amber-700">
                          <Sparkles className="w-2.5 h-2.5 text-[#B76E79]" />
                          <span>{profile?.tier || 'VIP Client'}</span>
                        </div>
                      </div>

                      {/* Profile Dropdown Navigation Controls */}
                      <div className="py-2 space-y-0.5 font-sans text-xs">
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            onAuthClick();
                          }}
                          className="w-full text-left px-2.5 py-1.5 text-stone-700 hover:text-stone-950 hover:bg-stone-50 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5 text-[#B76E79]" />
                          <span className="font-semibold">My Account Card</span>
                        </button>

                        {currentSession.role === 'admin' && (
                          <button
                            onClick={() => {
                              setDropdownOpen(false);
                              if (onAdminClick) {
                                onAdminClick();
                              }
                            }}
                            className="w-full text-left px-2.5 py-1.5 text-stone-700 hover:text-amber-700 hover:bg-amber-50/20 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <Shield className="w-3.5 h-3.5 text-amber-500" />
                            <span className="font-semibold">Admin Cockpit</span>
                          </button>
                        )}
                      </div>

                      {/* Log out section */}
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            if (onSignOut) {
                              onSignOut();
                            }
                          }}
                          className="w-full text-left px-2.5 py-1.5 text-red-650 hover:text-red-700 hover:bg-red-50/55 rounded-lg flex items-center gap-2 transition-colors font-mono font-bold uppercase tracking-wider text-[9px] cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5 text-red-500" />
                          <span>Sign Out</span>
                        </button>
                      </div>

                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={onAuthClick}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-50 hover:bg-[#FAF9F6] hover:text-[#B76E79] text-stone-700 rounded-full border border-[#EAE3DC] transition-all text-xs font-sans font-black uppercase tracking-wider cursor-pointer shadow-3xs hover:shadow-2xs leading-none select-none outline-none shrink-0"
                title="Access Member Account"
              >
                <User className="w-3.5 h-3.5 text-[#B76E79] shrink-0" />
                <span>Login</span>
              </button>
            )}

            {/* Wishlist Icon */}
            <button
              onClick={onWishlistClick}
              className="relative p-2 rounded-full hover:bg-stone-50 transition-all active:scale-90 group outline-none cursor-pointer"
              aria-label="View Wishlist"
            >
              <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-[#B76E79] text-[#B76E79]' : 'text-stone-700'} group-hover:scale-110 transition-transform`} />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center min-w-4 h-4 text-[8px] font-bold leading-none text-white bg-[#B76E79] rounded-full transform translate-x-1/4 -translate-y-1/4 px-1 shadow-xs animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onCartClick}
              className="flex items-center gap-2.5 p-1.5 sm:px-4 sm:py-2.5 rounded-full bg-stone-950 hover:bg-stone-850 text-white transition-all active:scale-95 group outline-none cursor-pointer shadow-xs glow-btn"
              aria-label="View Cart"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-stone-100 group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center w-3.5 h-3.5 text-[8px] font-bold leading-none text-stone-950 bg-rose-200 rounded-full font-mono">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-[11px] font-mono font-bold tracking-tight text-stone-200">
                {formatPrice(cartTotal)}
              </span>
            </button>

          </div>
        </div>

        {/* Categories on Mobile View */}
        <div className="md:hidden flex items-center gap-1.5 overflow-x-auto py-2.5 border-t border-stone-200/50 scrollbar-none">
          <button
            onClick={() => onCategoryChange(null)}
            className={`flex-shrink-0 text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-full transition-all cursor-pointer ${
              activeCategory === null
                ? 'bg-stone-950 text-white shadow-xs font-black'
                : 'bg-[#FAF6F2] border border-[#EAE3DC] text-stone-600'
            }`}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`flex-shrink-0 text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-full transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-stone-950 text-white shadow-xs font-black'
                  : 'bg-[#FAF6F2] border border-[#EAE3DC] text-stone-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Mobile Input Field */}
        <div className="lg:hidden pb-3 relative w-full border-t border-stone-100">
          <input
            type="text"
            placeholder="Search beauty collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF9F5] border border-[#EAE3DC] rounded-full py-2.5 pl-9 pr-4 text-xs tracking-wider placeholder-stone-400 outline-none focus:bg-white transition-all"
          />
          <Search className="absolute left-3 top-3 w-3.5 h-3.5 text-stone-400" />
        </div>

      </div>
    </header>
  );
}

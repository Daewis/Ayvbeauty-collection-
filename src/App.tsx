import { useState, useEffect } from 'react';
import { Sparkles, ArrowDown, Droplet, ShieldCheck, Heart, ShoppingBag, Eye, MessageSquare, Send, Instagram, Zap, Shield, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Type imports
import { Product, CartItem } from './types';

// Data and components
import { PRODUCTS, SOCIAL_PLATFORMS } from './data/products';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import WishlistDrawer from './components/WishlistDrawer';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import ScentQuiz from './components/ScentQuiz';
import WhatsAppWidget from './components/WhatsAppWidget';

// Backoffice and Auth imports
import { dbService, authService, UserSession, isSupabaseConfigured } from './lib/supabaseClient';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import AuthPage from './components/AuthPage';

export default function App() {
  // Sync and retrieve states through LocalStorage to ensure pristine durable experience
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ay_beauty_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('ay_beauty_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ay_beauty_likes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Authentication & Administrative Toggles
  const [currentSession, setCurrentSession] = useState<UserSession>(() => authService.getCurrentSession());
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeView, setActiveView] = useState<'store' | 'auth'>('store');
  const [activeUserProfile, setActiveUserProfile] = useState<{ fullName: string; tier: string } | null>(null);

  useEffect(() => {
    if (currentSession.email) {
      const emailKey = currentSession.email.toLowerCase();
      const profileKey = `ay_profile_${emailKey}`;
      try {
        const saved = localStorage.getItem(profileKey);
        if (saved) {
          setActiveUserProfile(JSON.parse(saved));
        } else {
          setActiveUserProfile({
            fullName: emailKey.split('@')[0].toUpperCase(),
            tier: (emailKey.includes('admin') || emailKey === 'davidabokunwa@gmail.com') ? 'Senior Store Moderator' : 'VIP Retail Client'
          });
        }
      } catch (e) {
        console.warn('Error reading active profile in App:', e);
      }
    } else {
      setActiveUserProfile(null);
    }
  }, [currentSession]);

  // Dynamic Catalog and Layout Content overlays (persisted through DB/LocalStorage)
  const [products, setProducts] = useState<Product[]>([]);
  const [contentConfig, setContentConfig] = useState({
    heroTitle: 'The ultimate finishing touch\nto your daily look.',
    heroSubtitle: 'Discover curated apparel, signature fragrances, and footwear designed to make heads turn. Welcome to AY Beauty Collections.',
    promoBanner: 'Free shipping on orders over ₦75,000 | Instantly Checkout via WhatsApp, Telegram & Instagram',
    activeCampaign: 'Step into your power. Dress for your success. ✨'
  });

  // Drawer & Modal control triggers
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Load live catalog and layout overlays on mount
  useEffect(() => {
    loadAtelierCatalog();
    dbService.registerStorefrontView(); // increment traffic analytics view count!
  }, []);

  const loadAtelierCatalog = async () => {
    try {
      const liveProducts = await dbService.getProducts();
      setProducts(liveProducts);
      
      const liveCopy = await dbService.getContent();
      setContentConfig(liveCopy);
    } catch (err) {
      console.warn('Fallback loading active.', err);
    }
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('ay_beauty_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ay_beauty_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('ay_beauty_likes', JSON.stringify(likedIds));
  }, [likedIds]);

  // Utility to determine real size/shade price adjustment
  const getItemPrice = (item: CartItem) => {
    let finalPrice = item.product.price;
    if (item.selectedVariant && item.selectedVariant.includes('+')) {
      const match = item.selectedVariant.replace(/,/g, '').match(/\+\s*₦\s*(\d+)/);
      if (match) {
        finalPrice += parseFloat(match[1]);
      }
    }
    return finalPrice;
  };

  // Calculations for Shopping Bag
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (getItemPrice(item) * item.quantity), 0);

  // Currency utility (Naira only)
  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  // Add items securely to shopping cart
  const handleAddToCart = (product: Product, selectedVariant?: string) => {
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(
        (item) => item.product.id === product.id && item.selectedVariant === selectedVariant
      );

      if (existingIdx > -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += 1;
        return updated;
      } else {
        return [...prevCart, { product, quantity: 1, selectedVariant }];
      }
    });
  };

  const handleUpdateCartQuantity = (productId: string, variant: string | undefined, delta: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId && item.selectedVariant === variant) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveFromCart = (productId: string, variant: string | undefined) => {
    setCart((prevCart) => {
      return prevCart.filter(
        (item) => !(item.product.id === productId && item.selectedVariant === variant)
      );
    });
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist((prevList) => {
      const exists = prevList.some((item) => item.id === product.id);
      if (exists) {
        return prevList.filter((item) => item.id !== product.id);
      } else {
        return [...prevList, product];
      }
    });

    setLikedIds((prevLikes) => {
      const exists = prevLikes.includes(product.id);
      if (exists) {
        return prevLikes.filter((id) => id !== product.id);
      } else {
        return [...prevLikes, product.id];
      }
    });
  };

  const handleCategoryChange = (category: string | null) => {
    setActiveCategory(category);
    // Smooth scroll down to main store catalog when mobile/desktop selection shifts
    const targetElement = document.getElementById('catalog-stage');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filter products based on search queries and category buttons
  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeCategory ? product.category === activeCategory : true;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      product.name.toLowerCase().includes(searchLower) ||
      product.tagline.toLowerCase().includes(searchLower) ||
      product.category.toLowerCase().includes(searchLower) ||
      product.description.toLowerCase().includes(searchLower) ||
      (product.benefits && product.benefits.some(b => b.toLowerCase().includes(searchLower)));

    return matchesCategory && matchesSearch;
  });  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col antialiased selection:bg-rose-100 selection:text-rose-800 relative">
      
      {/* Floating Admin Banner for active Admin Sessions */}
      {currentSession.role === 'admin' && (
        <div className="bg-amber-400 text-stone-950 font-mono text-[10px] sm:text-[11px] font-extrabold py-2.5 px-6 flex flex-col sm:flex-row gap-2 justify-between items-center z-111 border-b border-amber-500 sticky top-0 shadow-lg select-none">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 bg-rose-600 h-2 rounded-full animate-ping"></span>
            <span>👑 ACTIVE PARTNER ADMIN SESSION (ADMIN ACCESS MODES)</span>
          </div>
          <button 
            onClick={() => setIsAdminOpen(true)}
            className="bg-stone-950 text-white hover:bg-stone-850 px-4 py-1.5 rounded-lg uppercase tracking-widest text-[9px] cursor-pointer shadow-xs transition-transform active:scale-95 font-sans font-bold"
          >
            Open Admin Cockpit Dashboard ⚙️
          </button>
        </div>
      )}

      {/* Decorative Brand Glow Nodes in BG for Ultra Beauty Look */}
      <div className="absolute top-[10%] left-[-10%] w-[600px] h-[600px] rounded-full filter blur-[100px] glow-node-peach opacity-70 pointer-events-none z-0" />
      <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] rounded-full filter blur-[100px] glow-node-lavender opacity-60 pointer-events-none z-0" />
      <div className="absolute bottom-[10%] left-[5%] w-[450px] h-[450px] rounded-full filter blur-[100px] glow-node-gold opacity-50 pointer-events-none z-0" />

      {/* Luxury Top Promo Bar */}
      <div className="bg-stone-950 text-stone-200 text-center py-2.5 px-4 shadow-sm relative z-50">
        <p className="text-[10px] sm:text-[11px] font-mono tracking-widest font-bold uppercase flex items-center justify-center gap-1.5 select-none text-[#EAE3DC]">
          <Sparkles className="w-3.5 h-3.5 text-[#B76E79] animate-pulse" />
          {contentConfig.promoBanner}
          <Sparkles className="w-3.5 h-3.5 text-[#B76E79] animate-pulse" />
        </p>
      </div>

      {/* Embedded Floating Navigation Bar */}
      <Navbar
        wishlistCount={wishlist.length}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onWishlistClick={() => setIsWishlistOpen(true)}
        onCartClick={() => setIsCartOpen(true)}
        onCategoryChange={(cat) => {
          setActiveView('store');
          handleCategoryChange(cat);
        }}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onAuthClick={() => setActiveView('auth')}
        currentSession={currentSession}
        onAdminClick={() => setIsAdminOpen(true)}
        onSignOut={async () => {
          try {
            await authService.signOut();
            setCurrentSession({ email: null, role: null });
            setActiveView('store');
          } catch (err) {
            console.warn('Direct sign out failed:', err);
          }
        }}
        products={products}
      />

      {activeView === 'auth' ? (
        <AuthPage 
          currentSession={currentSession}
          onSessionUpdated={(sess) => {
            setCurrentSession(sess);
            if (sess.email) {
              setActiveView('store');
            }
          }}
          onBackToStore={() => setActiveView('store')}
        />
      ) : (
        <>
          {/* Main Luxury Hero Section */}
          <section className="relative overflow-hidden bg-white/70 border-b border-[#EAE3DC]/60 py-20 lg:py-28 px-4 sm:px-6 lg:px-8 z-10">
        {/* Abstract luxury aesthetic layout background */}
        <div className="absolute inset-0 z-0 opacity-10">
          <img 
            src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=80" 
            alt="aesthetic background grid decoration" 
            className="w-full h-full object-cover filter grayscale blur-xs"
          />
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          
          {/* Hero Lead Copywriter */}
          <div className="lg:col-span-7 space-y-7 text-left">
            <div className="flex flex-wrap gap-2.5 items-center">
              <div className="inline-flex items-center gap-2.5 bg-rose-50/60 border border-rose-100 px-4 py-1.5 rounded-full select-none">
                <span className="bg-[#B76E79] rounded-full w-2 h-2 animate-ping shrink-0" />
                <span className="text-[9px] font-mono font-bold tracking-widest text-[#B76E79] uppercase">
                  {contentConfig.activeCampaign ? `Active: ${contentConfig.activeCampaign}` : 'AY BOUTIQUE STORE • NEW RELEASES'}
                </span>
              </div>

              {currentSession.email && (
                <div className="inline-flex items-center gap-1.5 bg-emerald-55/70 border border-emerald-100 px-3.5 py-1.5 rounded-full shadow-3xs animate-fade-in select-none">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[8.5px] font-mono tracking-wider font-extrabold uppercase text-emerald-800">
                    Active Partner: {activeUserProfile?.fullName || currentSession.email.split('@')[0]} ({activeUserProfile?.tier || 'VIP Client'})
                  </span>
                </div>
              )}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-display font-medium tracking-tight text-stone-950 leading-[0.95] whitespace-pre-line">
              {contentConfig.heroTitle}
            </h1>

            <p className="text-xs sm:text-sm text-stone-550 max-w-lg leading-relaxed font-sans font-light">
              {contentConfig.heroSubtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-3.5 select-none">
              <button
                onClick={() => {
                  const el = document.getElementById('catalog-stage');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-stone-950 hover:bg-stone-800 text-stone-100 font-sans text-[11px] font-bold uppercase tracking-widest px-8 py-4 rounded-full flex items-center gap-2.5 transition-all outline-none shadow-md glow-btn cursor-pointer"
              >
                <span>Browse Catalog</span>
                <ArrowDown className="w-3.5 h-3.5 text-stone-300" />
              </button>

              <button
                onClick={() => handleCategoryChange('apparel')}
                className="bg-white hover:bg-[#FAF6F2] text-stone-900 border border-[#EAE3DC] font-sans text-[11px] font-bold uppercase tracking-widest px-7 py-4 rounded-full transition-all outline-none cursor-pointer"
              >
                Explore Apparel
              </button>
            </div>

            {/* Micro Live statistics */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[#EAE3DC]">
              <div>
                <span className="block font-serif text-2xl sm:text-3xl font-medium text-stone-900">100%</span>
                <span className="text-[8px] uppercase font-mono tracking-widest font-extrabold text-stone-400">Curated Boutique Quality</span>
              </div>
              <div>
                <span className="block font-serif text-2xl sm:text-3xl font-medium text-stone-900">4.9★</span>
                <span className="text-[8px] uppercase font-mono tracking-widest font-extrabold text-stone-400">Customer Satisfaction</span>
              </div>
              <div>
                <span className="block font-mono text-xl sm:text-2xl font-black text-[#B76E79] uppercase">Express</span>
                <span className="text-[8px] uppercase font-mono tracking-widest font-extrabold text-stone-400">Social Ordering Support</span>
              </div>
            </div>

          </div>

          {/* Hero Visual Collage Stage */}
          <div className="lg:col-span-5 relative hidden lg:block select-none">
            <div className="aspect-[4/5] h-[480px] relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white transform rotate-1">
              <img 
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80" 
                alt="AY Beauty & Fashion boutique representation" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 text-left">
                <span className="text-[9px] font-mono tracking-widest font-bold text-rose-300 uppercase block mb-1">
                  Boutique Spotlight
                </span>
                <h3 className="font-serif text-xl font-bold text-white">
                  Saffron Silk Dress
                </h3>
                <p className="text-xs text-stone-200 font-sans mt-1">
                  Made with pure lightweight Mulberry flows.
                </p>
              </div>
            </div>

            {/* Floating Perfume Bottle Thumbnail */}
            <div className="absolute -bottom-6 -left-8 bg-white p-3 rounded-2xl shadow-xl w-36 border border-stone-250/50 transform -rotate-6 pointer-events-none">
              <div className="rounded-xl overflow-hidden h-24 bg-stone-550">
                <img 
                  src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=300&q=80" 
                  alt="mini perfume bottle" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] font-serif font-black text-stone-900 mt-2 text-center tracking-wider">
                L'Ambre Elixir
              </p>
            </div>
          </div>

        </div>
      </section>



      {/* Signature Scent Finder Quiz */}
      <section className="bg-[#FAF9F6]/50 py-12 px-4 sm:px-6 lg:px-8 border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto">
          <ScentQuiz 
            products={products.length ? products : PRODUCTS}
            onAddToCart={handleAddToCart}
            onQuickView={(p) => setQuickViewProduct(p)}
          />
        </div>
      </section>

      {/* Main E-commerce Shop Canvas */}
      <main id="catalog-stage" className="flex-grow py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-stone-200">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#B76E79] uppercase block mb-1">
              THE BOUTIQUE COLLECTION
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              {activeCategory ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Collections` : 'All Boutique Products'}
            </h2>
          </div>

          {/* Filtering Metadata Indicator */}
          <div className="text-xs font-mono text-stone-400">
            Showing <strong className="text-stone-700">{filteredProducts.length}</strong> of{' '}
            <strong className="text-stone-700">{PRODUCTS.length}</strong> luxury items
          </div>
        </div>

        {/* Catalog Grid Area */}
        <AnimatePresence mode="popLayout">
          {filteredProducts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16 text-center text-stone-500"
            >
              <p className="text-sm font-semibold text-stone-700">No beauty items matched your exact search query</p>
              <p className="text-xs text-stone-400 mt-1">Try to browse general topics or change category selections</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory(null);
                }}
                className="mt-4 bg-stone-900 hover:bg-stone-800 text-white font-mono text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full outline-none"
              >
                Clear Filters
              </button>
            </motion.div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                  onAddToCart={handleAddToCart}
                  isLiked={likedIds.includes(product.id)}
                  onToggleLike={() => handleToggleWishlist(product)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>


      </>)}

      {/* Elegant Editorial Footer */}
      <footer className="bg-stone-950 text-stone-400 pt-16 pb-12 border-t border-stone-900 px-4 sm:px-6 lg:px-8 select-none">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Logo block */}
          <div className="md:col-span-5 space-y-4 text-left">
            <span className="font-serif text-3xl font-extrabold tracking-widest text-white block">
              AY<span className="text-rose-500 font-sans">.</span>
            </span>
            <p className="text-xs text-stone-400 max-w-sm leading-relaxed">
              AY Beauty Collections is a premium boutique store offering curated styling apparel, elegant footwear, signature scents, and luxury cosmetics designed to help you look unforgettable and feel unstoppable.
            </p>
            <div className="flex gap-3 text-stone-500">
              {SOCIAL_PLATFORMS.map((platform) => (
                <a
                  key={platform.id}
                  href={`#${platform.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setIsCheckoutOpen(true);
                  }}
                  className="p-1.5 rounded-full bg-stone-900 border border-stone-800 text-stone-300 hover:text-rose-400 transition-colors"
                  title={`Order via ${platform.name}`}
                >
                  <span className="text-[10px] font-mono font-bold px-1">{platform.name}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Links 1 */}
          <div className="md:col-span-3 text-left">
            <h4 className="text-stone-300 text-xs font-mono font-bold tracking-widest uppercase mb-4">
              Store Collections
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li>
                <button onClick={() => handleCategoryChange('apparel')} className="hover:text-white transition-colors text-left cursor-pointer">
                  Designer Apparel
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryChange('shoes')} className="hover:text-white transition-colors text-left cursor-pointer">
                  Statement Shoes
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryChange('fragrance')} className="hover:text-white transition-colors text-left cursor-pointer">
                  Signature Fragrances
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryChange('beauty')} className="hover:text-white transition-colors text-left cursor-pointer">
                  Vanity Cosmetics
                </button>
              </li>
              <li className="pt-2.5 mt-2.5 border-t border-stone-900">
                <button 
                  onClick={() => {
                    if (currentSession.role === 'admin') {
                      setIsAdminOpen(true);
                    } else {
                      setActiveView('auth');
                    }
                  }} 
                  className="text-amber-500 hover:text-amber-400 font-mono tracking-wider font-extrabold uppercase text-[10px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-[#B76E79]" />
                  <span>Partner Admin Portal</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Links 2 */}
          <div className="md:col-span-4 text-left">
            <h4 className="text-stone-300 text-xs font-mono font-bold tracking-widest uppercase mb-4">
              Instant Social Reservation
            </h4>
            <p className="text-xs text-stone-400 mb-3 leading-relaxed">
              Ready to execute your order? Submit your shopping cart details. You can copy the generated receipt with one-click and send to any of our handles. We dispatch worldwide instantly from Lagos.
            </p>
            <div className="flex text-[11px] text-rose-300 gap-1.5 font-mono">
              <span>⏰ Standard Dispatch: Daily 9AM - 8PM</span>
            </div>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="max-w-7xl mx-auto pt-10 mt-10 border-t border-stone-900 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
          <p>© {new Date().getFullYear()} AY BEAUTY COLLECTION. ALL RIGHTS RESERVED.</p>
          <p className="text-[10px] text-stone-500">
            Formulated in Paris • Packed passionately in Nigeria • Globally delivered.
          </p>
        </div>
      </footer>

      {/* Drawers and Modals Overlays */}
      <AnimatePresence>
        {/* Wishlist slide drawer */}
        {isWishlistOpen && (
          <WishlistDrawer
            isOpen={isWishlistOpen}
            onClose={() => setIsWishlistOpen(false)}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
          />
        )}

        {/* Shopping Cart slide drawer */}
        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onCheckoutClick={() => {
              setIsCartOpen(false);
              setIsCheckoutOpen(true);
            }}
          />
        )}

        {/* Social Checkout Modal */}
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cart={cart}
          />
        )}

        {/* Product Quick View Modal */}
        {quickViewProduct && (
          <ProductDetailModal
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
            onAddToCart={handleAddToCart}
          />
        )}

        {/* Admin Workshop Control Drawer Panel */}
        {isAdminOpen && (
          <AdminPanel
            isOpen={isAdminOpen}
            onClose={() => setIsAdminOpen(false)}
            onProductsUpdated={loadAtelierCatalog}
          />
        )}

        {/* Member Access / Administration Authentication Dialog */}
        {isAuthOpen && (
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            onSessionUpdated={(sess) => setCurrentSession(sess)}
            currentSession={currentSession}
          />
        )}
      </AnimatePresence>

      {/* Floating Active Consult Widget */}
      <WhatsAppWidget />

    </div>
  );
}

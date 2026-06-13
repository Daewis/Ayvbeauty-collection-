import React, { useState, useEffect } from 'react';
import { 
  X, Search, PlusCircle, Trash2, Edit, Save, RefreshCw, BarChart2, Users, 
  Settings as SettingsIcon, Layout, FileText, Check, AlertCircle, Sparkles, 
  Globe, Shield, DollarSign, Truck, Percent, ShoppingBag, Eye, TrendingUp, HelpCircle, Upload
} from 'lucide-react';
import { Product } from '../types';
import { dbService, isSupabaseConfigured } from '../lib/supabaseClient';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onProductsUpdated: () => void;
}

export default function AdminPanel({ isOpen, onClose, onProductsUpdated }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'customers' | 'content' | 'analytics' | 'settings'>('analytics');
  
  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [content, setContent] = useState<any>({
    heroTitle: '',
    heroSubtitle: '',
    promoBanner: '',
    activeCampaign: ''
  });
  const [analytics, setAnalytics] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);

  // Loading States
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Search & Filter
  const [productQuery, setProductQuery] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');

  // Editing States
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    tagline: '',
    price: 45000,
    category: 'apparel',
    images: ['https://images.unsplash.com/photo-1548624149-f55e039bf4d1?auto=format&fit=crop&w=800&q=80'],
    description: '',
    benefits: ['Premium tailoring finish', 'Comfortable and fits perfectly', 'Highly durable materials'],
    variants: { type: 'Size', options: ['S', 'M', 'L', 'XL'] },
    rating: 5.0,
    reviewsCount: 1,
    isNew: true,
    isBestSeller: false
  });

  const [newCustomer, setNewCustomer] = useState<any>({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    companyName: '',
    tier: 'Retail Client',
    totalSpent: 0,
    ordersCount: 0
  });
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [customEditCategoryInput, setCustomEditCategoryInput] = useState('');

  // Custom Dialog system to replace alert & confirm for iframe safety and premium aesthetic
  const [customDialog, setCustomDialog] = useState<{
    isOpen: boolean;
    type: 'confirm' | 'alert';
    title: string;
    message: string;
    onConfirm?: () => void;
  } | null>(null);

  const showAlert = (title: string, message: string) => {
    setCustomDialog({
      isOpen: true,
      type: 'alert',
      title,
      message
    });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setCustomDialog({
      isOpen: true,
      type: 'confirm',
      title,
      message,
      onConfirm
    });
  };

  // Fetch all databases on open
  useEffect(() => {
    if (isOpen) {
      loadAllData();
    }
  }, [isOpen]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const results = await Promise.all([
        dbService.getProducts(),
        dbService.getCustomers(),
        dbService.getContent(),
        dbService.getAnalytics(),
        dbService.getSettings()
      ]);
      setProducts(results[0]);
      setCustomers(results[1]);
      setContent(results[2]);
      setAnalytics(results[3]);
      setSettings(results[4]);
    } catch (err) {
      console.error('Data loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const triggerNotification = (message: string) => {
    setSaveStatus(message);
    setTimeout(() => {
      setSaveStatus(null);
    }, 4000);
  };

  // Dynamically obtain unique active categories from the loaded list of products
  const uniqueCategories = Array.from(new Set([
    'apparel', 'shoes', 'fragrance', 'beauty',
    ...(products || []).map(p => p.category.toLowerCase())
  ])).filter(Boolean);

  // Products CRUD
  const handleSaveProductEdit = async () => {
    if (!editingProduct) return;
    try {
      let finalProduct = { ...editingProduct };
      if (finalProduct.category === '_custom') {
        if (!customEditCategoryInput.trim()) {
          showAlert('Category Name Required', 'Please enter a custom category name.');
          return;
        }
        finalProduct.category = customEditCategoryInput.trim().toLowerCase();
      }
      await dbService.saveProduct(finalProduct, false);
      triggerNotification('Product updated beautifully! ✨');
      setEditingProduct(null);
      setCustomEditCategoryInput('');
      loadAllData();
      onProductsUpdated();
    } catch (err) {
      triggerNotification('Error updating product details.');
    }
  };

  const handleCreateProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      showAlert('Required Fields', 'Product name and price are required.');
      return;
    }
    try {
      let categoryToUse = newProduct.category || 'apparel';
      if (categoryToUse === '_custom') {
        if (!customCategoryInput.trim()) {
          showAlert('Category Name Required', 'Please enter a custom category name.');
          return;
        }
        categoryToUse = customCategoryInput.trim().toLowerCase();
      }

      const productToSave: Product = {
        id: 'p_' + Date.now(),
        name: newProduct.name,
        tagline: newProduct.tagline || 'Luxury Essentials',
        price: Number(newProduct.price),
        category: categoryToUse,
        images: newProduct.images || [],
        description: newProduct.description || 'No description available.',
        benefits: newProduct.benefits || [],
        variants: newProduct.variants,
        rating: 5.0,
        reviewsCount: 1,
        isNew: newProduct.isNew,
        isBestSeller: newProduct.isBestSeller
      };
      await dbService.saveProduct(productToSave, true);
      triggerNotification('Product created successfully! 📦');
      setIsNewProductModalOpen(false);
      setCustomCategoryInput('');
      // Reset form
      setNewProduct({
        name: '',
        tagline: '',
        price: 45000,
        category: 'apparel',
        images: ['https://images.unsplash.com/photo-1548624149-f55e039bf4d1?auto=format&fit=crop&w=800&q=80'],
        description: '',
        benefits: ['Premium tailoring finish', 'Comfortable and fits perfectly'],
        variants: { type: 'Size', options: ['S', 'M', 'L', 'XL'] },
        rating: 5.0,
        reviewsCount: 1,
        isNew: true,
        isBestSeller: false
      });
      loadAllData();
      onProductsUpdated();
    } catch (err) {
      triggerNotification('Error creating new product.');
    }
  };

  const handleDeleteProduct = (id: string) => {
    showConfirm(
      'Confirm Deletion',
      'Are you completely sure you want to delete this exquisite product? This action cannot be undone.',
      async () => {
        try {
          await dbService.deleteProduct(id);
          triggerNotification('Product successfully deleted.');
          loadAllData();
          onProductsUpdated();
        } catch (err) {
          triggerNotification('Error deleting product.');
        }
      }
    );
  };

  // Customers CRUD
  const handleCreateCustomer = async () => {
    if (!newCustomer.fullName || !newCustomer.phone) {
      showAlert('Required Fields', 'Full Name and Phone Number are required.');
      return;
    }
    try {
      await dbService.saveCustomer(newCustomer, true);
      triggerNotification('Buyer profile generated! ✨');
      setIsAddingCustomer(false);
      setNewCustomer({
        fullName: '',
        phone: '',
        address: '',
        city: '',
        companyName: '',
        tier: 'Retail VIP Client',
        totalSpent: 0,
        ordersCount: 0
      });
      loadAllData();
    } catch (err) {
      triggerNotification('Failed to save profile details.');
    }
  };

  const handleDeleteCustomer = (id: string) => {
    showConfirm(
      'Confirm Deletion',
      'Are you sure you want to delete this user profile completely? All records will be archived.',
      async () => {
        try {
          await dbService.deleteCustomer(id);
          triggerNotification('Customer profile closed.');
          loadAllData();
        } catch (err) {
          console.error(err);
        }
      }
    );
  };

  // Content Save
  const handleSaveContent = async () => {
    try {
      await dbService.saveContent(content);
      triggerNotification('Storefront media and campaign metatext updated!');
      window.location.reload(); // reload to show full live changes on front page!
    } catch (e) {
      triggerNotification('Content update unsuccessful.');
    }
  };

  // Settings Save
  const handleSaveSettings = async () => {
    try {
      await dbService.saveSettings(settings);
      triggerNotification('Payments, Shipping configs & taxes customized! ⚙️');
    } catch (e) {
      triggerNotification('Failed to update config options.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 bg-stone-900/60 backdrop-blur-md flex justify-end transition-opacity overflow-hidden">
      
      {/* Drawer Container */}
      <div className="w-full max-w-5xl bg-white h-full flex flex-col shadow-2xl relative animate-slide-left overflow-y-auto">
        
        {/* Header bar */}
        <div className="border-b border-stone-200 px-6 py-4.5 bg-stone-950 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#B76E79] rounded-lg text-white">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-wider uppercase font-sans">
                Store Admin Dashboard
              </h1>
              <p className="text-[10px] text-[#B76E79] font-mono tracking-wider mt-0.5 flex items-center gap-1.5 font-bold uppercase">
                <span className="inline-block w-2 w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Secure Store Ledger Node Active</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {saveStatus && (
              <div className="bg-[#B76E79] text-[#FAF6F2] font-mono text-[9px] uppercase tracking-widest px-3.5 py-1.5 rounded-full shadow-md animate-fade-in flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 animate-spin" />
                <span>{saveStatus}</span>
              </div>
            )}
            <button 
              onClick={onClose}
              className="p-1.5 text-stone-300 hover:text-white hover:bg-stone-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Info Banner removed for private mode */}

        {/* Dashboard Navigation Tabs */}
        <div className="px-6 border-b border-stone-200 bg-stone-50 flex gap-1 select-none font-mono text-xs font-bold overflow-x-auto shrink-0">
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`px-4.5 py-3.5 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'analytics' 
                ? 'border-stone-900 text-stone-950 bg-white' 
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <BarChart2 className="w-4 h-4 text-[#B76E79]" />
            <span>Store Analytics</span>
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-4.5 py-3.5 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'products' 
                ? 'border-stone-900 text-stone-950 bg-white' 
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-[#B76E79]" />
            <span>Products & Inventory</span>
          </button>
          <button 
            onClick={() => setActiveTab('customers')}
            className={`px-4.5 py-3.5 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'customers' 
                ? 'border-stone-900 text-stone-950 bg-white' 
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Users className="w-4 h-4 text-[#B76E79]" />
            <span>B2B & Buyers</span>
          </button>
          <button 
            onClick={() => setActiveTab('content')}
            className={`px-4.5 py-3.5 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'content' 
                ? 'border-stone-900 text-stone-950 bg-white' 
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Layout className="w-4 h-4 text-[#B76E79]" />
            <span>Storefront Content Overlay</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-4.5 py-3.5 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'settings' 
                ? 'border-stone-900 text-stone-950 bg-white' 
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <SettingsIcon className="w-4 h-4 text-[#B76E79]" />
            <span>Global Settings</span>
          </button>
        </div>

        {/* Scrollable Workspace content Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-stone-50/50">

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <RefreshCw className="w-8 h-8 text-[#B76E79] animate-spin" />
              <p className="text-xs font-mono text-stone-500 uppercase tracking-widest animate-pulse">
                Fetching Secure Store Ledger...
              </p>
            </div>
          ) : (
            <>
              {/* ==================== 1. ANALYTICS WORKSPACE ==================== */}
              {activeTab === 'analytics' && analytics && (
                <div className="space-y-6 text-left">
                  {/* Summary Bento blocks */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4.5 rounded-2xl border border-[#EAE3DC] shadow-xs select-none">
                      <p className="text-[10px] font-mono font-bold tracking-widest text-stone-400 uppercase">
                        Active Inhouse views
                      </p>
                      <h3 className="text-2xl font-black text-stone-900 mt-1 font-sans">
                        {analytics.views.toLocaleString()}
                      </h3>
                      <p className="text-[9px] font-mono text-emerald-600 mt-1.5 flex items-center gap-1 font-bold">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        <span>+18.4% this month</span>
                      </p>
                    </div>

                    <div className="bg-white p-4.5 rounded-2xl border border-[#EAE3DC] shadow-xs select-none">
                      <p className="text-[10px] font-mono font-bold tracking-widest text-stone-400 uppercase">
                        Settle Orders Count
                      </p>
                      <h3 className="text-2xl font-black text-stone-900 mt-1 font-sans">
                        {analytics.orders}
                      </h3>
                      <p className="text-[9px] font-mono text-emerald-600 mt-1.5 flex items-center gap-1 font-bold">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        <span>+12.6% growth</span>
                      </p>
                    </div>

                    <div className="bg-white p-4.5 rounded-2xl border border-[#EAE3DC] shadow-xs select-none">
                      <p className="text-[10px] font-mono font-bold tracking-widest text-[#B76E79] uppercase">
                        Store Net Revenue 
                      </p>
                      <h3 className="text-2xl font-black text-stone-900 mt-1 font-sans">
                        ₦{analytics.revenue.toLocaleString()}
                      </h3>
                      <p className="text-[9px] font-mono text-emerald-600 mt-1.5 flex items-center gap-1 font-bold">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        <span>High-ticket VIP conversion</span>
                      </p>
                    </div>

                    <div className="bg-white p-4.5 rounded-2xl border border-[#EAE3DC] shadow-xs select-none">
                      <p className="text-[10px] font-mono font-bold tracking-widest text-stone-400 uppercase">
                        Order conversion rate
                      </p>
                      <h3 className="text-2xl font-black text-stone-900 mt-1 font-sans">
                        {analytics.conversionRate}%
                      </h3>
                      <p className="text-[9px] font-mono text-stone-500 mt-1.5 font-bold">
                        Avg value: ₦78,400
                      </p>
                    </div>
                  </div>

                  {/* Revenue Growth Reports Overview */}
                  <div className="bg-white p-5 rounded-2xl border border-[#EAE3DC] shadow-xs">
                    <h3 className="text-[11px] font-mono font-bold tracking-wider text-stone-800 uppercase mb-4 flex items-center gap-1.5 select-none">
                      <BarChart2 className="w-4 h-4 text-[#B76E79]" />
                      <span>Yearly Sales Traffic Reports</span>
                    </h3>

                    {/* Highly responsive Simulated SVG Bar graphs (avoids recharts node module bugs) */}
                    <div className="h-60 flex items-end gap-3 sm:gap-6 border-b border-l border-stone-200 p-2 text-stone-700">
                      {analytics.chartData.map((d: any, idx: number) => {
                        const hPercent = Math.max(10, Math.min(100, (d.sales / 13000000) * 100));
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end relative">
                            {/* Hover metrics tooltip */}
                            <div className="absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-900 text-stone-100 p-2 rounded-lg text-[9px] font-mono shadow-md z-40 -translate-y-6">
                              <p className="font-bold">Sales: ₦{d.sales.toLocaleString()}</p>
                              <p className="text-stone-400 mt-0.5">Visits: {d.traffic}</p>
                            </div>
                            {/* Bar item */}
                            <div 
                              style={{ height: `${hPercent}%` }}
                              className="w-full bg-gradient-to-t from-stone-900 to-[#B76E79] hover:opacity-85 transition-opacity rounded-t-lg shadow-sm"
                            ></div>
                            <span className="text-[10px] font-mono font-semibold text-stone-400 mt-2 select-none">
                              {d.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Sales Conversion Statistics List */}
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-100">
                      <div>
                        <h4 className="text-[10px] font-mono uppercase tracking-widest text-[#B76E79] font-bold mb-2">
                          Top-Performing Collections
                        </h4>
                        <div className="space-y-2">
                          {[
                            { name: 'Skincare (Glow Potions)', percent: 54, sales: '₦15,363,000' },
                            { name: 'Luxury Fragrance (Aged Elixirs)', percent: 28, sales: '₦7,966,000' },
                            { name: 'Matte Botanical Pigments', percent: 12, sales: '₦3,414,000' },
                            { name: 'Silk Hair Therapy', percent: 6, sales: '₦1,707,000' },
                          ].map((item, id) => (
                            <div key={id} className="flex items-center justify-between text-xs font-sans">
                              <span className="text-stone-600 truncate">{item.name}</span>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-semibold text-stone-900">{item.sales}</span>
                                <span className="text-[10px] text-stone-400 font-mono w-8 text-right">{item.percent}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-mono uppercase tracking-widest text-stone-500 font-bold mb-2">
                          Storefront Marketing Conversion Funnel
                        </h4>
                        <div className="space-y-2">
                          {[
                            { step: 'Direct visits & Instagram referrals', val: '14,205 session', conversion: '100%' },
                            { step: 'Selected variants & Added to bag', val: '3,842 session', conversion: '27.0%' },
                            { step: 'Drafted custom social invoice', val: '1,120 session', conversion: '7.8%' },
                            { step: 'Dispatched checkouts via WhatsApp/socials', val: '438 execution', conversion: '3.08%' },
                          ].map((f, id) => (
                            <div key={id} className="flex items-center justify-between text-xs font-sans">
                              <span className="text-stone-600 truncate">{f.step}</span>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-semibold text-stone-900">{f.val}</span>
                                <span className="text-[10px] text-stone-400 font-mono w-10 text-right">{f.conversion}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 2. PRODUCTS & INVENTORY WORKSPACE ==================== */}
              {activeTab === 'products' && (
                <div className="space-y-4 text-left">
                  {/* Actions Bar */}
                  <div className="bg-white p-4 rounded-2xl border border-[#EAE3DC] flex flex-col sm:flex-row justify-between items-center gap-3 shadow-xs">
                    
                    {/* Search Field */}
                    <div className="relative w-full sm:max-w-xs">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Filter active catalog..."
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-[#EAE3DC] bg-[#FAF9F6] rounded-xl text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none transition-all placeholder:text-stone-400 font-sans"
                      />
                    </div>

                    {/* New Product trigger Button */}
                    <button 
                      onClick={() => setIsNewProductModalOpen(true)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-4.5 py-2 bg-stone-950 text-[#FAF6F2] hover:bg-stone-800 font-mono text-[10px] uppercase font-bold tracking-wider rounded-xl cursor-pointer transition-all active:scale-95"
                    >
                      <PlusCircle className="w-4 h-4 text-[#B76E79]" />
                      <span>Add New Product</span>
                    </button>
                  </div>

                  {/* Active List of Products Grid */}
                  <div className="bg-white rounded-2xl border border-[#EAE3DC] overflow-hidden shadow-xs">
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full text-left font-sans border-collapse">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 text-[10px] font-mono tracking-widest uppercase select-none">
                            <th className="px-5 py-4">Article</th>
                            <th className="px-4 py-4">Collection</th>
                            <th className="px-4 py-4">Price (Naira)</th>
                            <th className="px-4 py-4">Tagline</th>
                            <th className="px-4 py-4 text-center">Badges</th>
                            <th className="px-5 py-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {products
                            .filter(p => p.name.toLowerCase().includes(productQuery.toLowerCase()) || p.category.toLowerCase().includes(productQuery.toLowerCase()))
                            .map((product) => (
                              <tr key={product.id} className="hover:bg-stone-50/50 transition-colors">
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#EAE3DC] bg-stone-100 shrink-0 select-none">
                                      <img 
                                        src={product.images[0]} 
                                        alt={product.name} 
                                        className="w-full h-full object-cover" 
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-extrabold text-stone-900 truncate max-w-[200px]">{product.name}</p>
                                      <p className="text-[9px] font-mono font-medium text-stone-400 uppercase mt-0.5 tracking-wide">{product.id}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="px-2.5 py-1 rounded-full bg-stone-100 text-[10px] font-mono tracking-wider uppercase text-stone-500">
                                    {product.category}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-stone-900 font-bold font-mono">
                                  ₦{product.price.toLocaleString()}
                                </td>
                                <td className="px-4 py-3.5 text-stone-500 font-light truncate max-w-[250px]">
                                  {product.tagline}
                                </td>
                                <td className="px-4 py-3.5 text-center select-none">
                                  <div className="flex items-center justify-center gap-1.5">
                                    {product.isNew && (
                                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[8px] font-mono font-black uppercase">
                                        New
                                      </span>
                                    )}
                                    {product.isBestSeller && (
                                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[8px] font-mono font-black uppercase">
                                        Best
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <div className="flex items-center justify-end gap-2.5">
                                    <button 
                                      onClick={() => setEditingProduct(product)}
                                      className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:border-stone-900 hover:text-stone-900 transition-colors cursor-pointer"
                                      title="Edit Product"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteProduct(product.id)}
                                      className="p-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 hover:border-red-400 transition-colors cursor-pointer"
                                      title="Remove from Catalog"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 3. CUSTOMERS & BUYER PROFILES WORKSPACE ==================== */}
              {activeTab === 'customers' && (
                <div className="space-y-4 text-left">
                  {/* Action bar */}
                  <div className="bg-white p-4 rounded-xl border border-[#EAE3DC] flex flex-col sm:flex-row justify-between items-center gap-3">
                    <div className="relative w-full sm:max-w-xs">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Filter profiles..."
                        value={customerQuery}
                        onChange={(e) => setCustomerQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-[#EAE3DC] bg-[#FAF9F6] rounded-xl text-xs focus:ring-1 focus:ring-stone-400 focus:outline-none transition-all placeholder:text-stone-400"
                      />
                    </div>

                    <button 
                      onClick={() => setIsAddingCustomer(prev => !prev)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-stone-950 text-white hover:bg-stone-800 font-mono text-[10px] uppercase font-bold tracking-wider rounded-xl cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4 text-[#B76E79]" />
                      <span>{isAddingCustomer ? 'Cancel Creation' : 'Register Customer'}</span>
                    </button>
                  </div>

                  {/* Customer Quick Registration Form overlay */}
                  {isAddingCustomer && (
                    <div className="bg-[#FAF6F2] border border-[#EAE3DC] p-5 rounded-2xl space-y-3.5 animate-slide-up">
                      <h4 className="text-[11px] font-mono uppercase tracking-wider text-stone-900 font-bold mb-1">
                        Generate Buyer Portfolio (B2B wholesale / VIP retail)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input 
                          type="text" 
                          placeholder="Full Client Name *" 
                          value={newCustomer.fullName}
                          onChange={(e) => setNewCustomer({...newCustomer, fullName: e.target.value})}
                          className="bg-white border border-[#EAE3DC] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                        />
                        <input 
                          type="text" 
                          placeholder="Primary Phone Number *" 
                          value={newCustomer.phone}
                          onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                          className="bg-white border border-[#EAE3DC] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                        />
                        <input 
                          type="text" 
                          placeholder="Corporate B2B Entity (leave empty if retail)" 
                          value={newCustomer.companyName}
                          onChange={(e) => setNewCustomer({...newCustomer, companyName: e.target.value})}
                          className="bg-white border border-[#EAE3DC] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input 
                          type="text" 
                          placeholder="Mailing Address" 
                          value={newCustomer.address}
                          onChange={(e) => setNewCustomer({...newCustomer, address: e.target.value})}
                          className="bg-white border border-[#EAE3DC] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                        />
                        <input 
                          type="text" 
                          placeholder="Primary State / City" 
                          value={newCustomer.city}
                          onChange={(e) => setNewCustomer({...newCustomer, city: e.target.value})}
                          className="bg-white border border-[#EAE3DC] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                        />
                        <select 
                          value={newCustomer.tier}
                          onChange={(e) => setNewCustomer({...newCustomer, tier: e.target.value})}
                          className="bg-white border border-[#EAE3DC] p-2.5 rounded-xl text-xs font-mono font-black tracking-wide"
                        >
                          <option>VIP Retail Client</option>
                          <option>B2B Platinum Wholesale</option>
                          <option>B2B Elite Distributor</option>
                          <option>Regular Storefront Shopper</option>
                        </select>
                      </div>
                      <div className="flex gap-2 justify-end pt-1">
                        <button 
                          onClick={handleCreateCustomer}
                          className="px-4.5 py-2.5 bg-[#B76E79] text-white hover:bg-opacity-90 rounded-lg text-xs font-mono uppercase tracking-widest font-bold cursor-pointer"
                        >
                          Establish Profile
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Customers profiles list */}
                  <div className="bg-white rounded-2xl border border-[#EAE3DC] overflow-hidden shadow-xs">
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full text-left font-sans border-collapse">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 text-[10px] font-mono tracking-widest uppercase">
                            <th className="px-5 py-4">Buyer Client</th>
                            <th className="px-4 py-4">Contact Detail</th>
                            <th className="px-4 py-4">State / Location</th>
                            <th className="px-4 py-4">Client Level</th>
                            <th className="px-4 py-4">Orders Count</th>
                            <th className="px-4 py-4">Store Net Spent</th>
                            <th className="px-5 py-4 text-right">Delete Profile</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {customers
                            .filter(c => c.fullName.toLowerCase().includes(customerQuery.toLowerCase()) || (c.companyName && c.companyName.toLowerCase().includes(customerQuery.toLowerCase())))
                            .map((customer) => (
                              <tr key={customer.id} className="hover:bg-stone-50/50 transition-colors">
                                <td className="px-5 py-3.5">
                                  <div>
                                    <p className="font-extrabold text-stone-900">{customer.fullName}</p>
                                    {customer.companyName && (
                                      <p className="text-[10px] text-[#B76E79] font-mono uppercase mt-0.5 tracking-wide">
                                        🏢 {customer.companyName}
                                      </p>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 font-normal text-stone-500">
                                  {customer.phone}
                                </td>
                                <td className="px-4 py-3.5 font-medium text-stone-600">
                                  {customer.city || 'Undetected'}
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="px-2.5 py-1 rounded bg-[#FAF6F2] text-[#B76E79] text-[9px] font-mono border border-stone-100 uppercase tracking-widest">
                                    {customer.tier}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 font-mono text-stone-900 font-bold">
                                  {customer.ordersCount} runs
                                </td>
                                <td className="px-4 py-3.5 text-stone-950 font-black font-mono">
                                  ₦{(customer.totalSpent || 0).toLocaleString()}
                                </td>
                                <td className="px-5 py-4 text-right">
                                  <button 
                                    onClick={() => handleDeleteCustomer(customer.id)}
                                    className="p-1 text-stone-400 hover:text-red-500 rounded hover:bg-stone-100"
                                    title="Close Profile Ledger"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 4. STOREFRONT CONTENT OVERLAY WORKSPACE ==================== */}
              {activeTab === 'content' && (
                <div className="bg-white rounded-2xl border border-[#EAE3DC] p-6 text-left space-y-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
                    <Layout className="w-5 h-5 text-[#B76E79]" />
                    <div>
                      <h3 className="text-xs font-mono font-black tracking-widest uppercase text-stone-900">
                        Customize Media Headings & Campaigns
                      </h3>
                      <p className="text-[10px] text-stone-400 font-light mt-0.5">
                        These texts control the live landing page copy dynamically. Click Save to execute updates.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Hero Title */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono tracking-widest text-[#B76E79] font-bold uppercase select-none">
                        Main Visual Hero Title (\n splits to a new line)
                      </label>
                      <textarea 
                        rows={3}
                        value={content.heroTitle}
                        onChange={(e) => setContent({...content, heroTitle: e.target.value})}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl p-3 text-xs font-sans focus:ring-1 focus:ring-stone-400 focus:outline-none text-stone-900 font-extrabold"
                      />
                    </div>

                    {/* Hero Subtitle */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono tracking-widest text-stone-500 font-bold uppercase select-none">
                        Hero Description Subtitle
                      </label>
                      <textarea 
                        rows={3}
                        value={content.heroSubtitle}
                        onChange={(e) => setContent({...content, heroSubtitle: e.target.value})}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl p-3 text-xs font-light leading-relaxed focus:ring-1 focus:ring-stone-400 focus:outline-none text-stone-600"
                      />
                    </div>

                    {/* Announcement text */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono tracking-widest text-stone-500 font-bold uppercase select-none">
                        Top Announcement Ribbon Text
                      </label>
                      <input 
                        type="text"
                        value={content.promoBanner}
                        onChange={(e) => setContent({...content, promoBanner: e.target.value})}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl p-3 text-xs font-medium focus:ring-1 focus:ring-stone-400 focus:outline-none text-stone-800"
                      />
                    </div>

                    {/* Promotional Campaign drop text */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono tracking-widest text-stone-500 font-bold uppercase select-none">
                        Active Campaigns Accent Text (Landing Page Highlight)
                      </label>
                      <input 
                        type="text"
                        value={content.activeCampaign || ''}
                        onChange={(e) => setContent({...content, activeCampaign: e.target.value})}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl p-3 text-xs font-medium focus:ring-1 focus:ring-stone-400 focus:outline-none text-stone-800"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex justify-end">
                    <button 
                      onClick={handleSaveContent}
                      className="flex items-center gap-2 px-6 py-3 bg-stone-950 text-[#FAF6F2] hover:bg-stone-800 font-mono text-[10px] uppercase font-bold tracking-widest rounded-xl cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 text-[#B76E79]" />
                      <span>Save and Live Update Storefront</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== 5. GLOBAL SETTINGS WORKSPACE ==================== */}
              {activeTab === 'settings' && settings && (
                <div className="bg-white rounded-2xl border border-[#EAE3DC] p-6 text-left space-y-6 shadow-xs">
                  
                  {/* Payments Config info */}
                  <div className="space-y-3.5 pb-5 border-b border-stone-100">
                    <h3 className="text-xs font-mono font-black tracking-widest uppercase text-stone-900 flex items-center gap-1.5 select-none">
                      <DollarSign className="w-4 h-4 text-[#B76E79]" />
                      <span>Configure Store Payments channels</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <label className="flex items-center gap-2.5 p-3.5 border border-stone-100 bg-[#FAF9F6] rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.payment_methods.bankTransfer}
                          onChange={(e) => setSettings({
                            ...settings, 
                            payment_methods: { ...settings.payment_methods, bankTransfer: e.target.checked }
                          })}
                          className="accent-[#B76E79]"
                        />
                        <span className="text-xs font-sans text-stone-800 font-bold">Accept Direct Bank Transfer</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3.5 border border-stone-100 bg-[#FAF9F6] rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.payment_methods.whatsAppPay}
                          onChange={(e) => setSettings({
                            ...settings, 
                            payment_methods: { ...settings.payment_methods, whatsAppPay: e.target.checked }
                          })}
                          className="accent-[#B76E79]"
                        />
                        <span className="text-xs font-sans text-stone-800 font-bold">Social App Checks Out</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3.5 border border-stone-100 bg-[#FAF9F6] rounded-xl cursor-pointer opacity-70">
                        <input 
                          type="checkbox" 
                          checked={settings.payment_methods.paystack}
                          disabled
                          className="accent-[#B76E79]"
                        />
                        <span className="text-xs font-sans text-stone-500 font-medium">Automatic Paystack Gateway (Draft)</span>
                      </label>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-stone-500 uppercase font-black">
                        Direct Bank Settle Accounts Details
                      </label>
                      <input 
                        type="text" 
                        value={settings.payment_methods.notes}
                        onChange={(e) => setSettings({
                          ...settings, 
                          payment_methods: { ...settings.payment_methods, notes: e.target.value }
                        })}
                        className="w-full bg-[#FAF9F6] border border-[#EAE3DC] rounded-xl p-2.5 text-xs text-stone-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Shipping rates configurator */}
                  <div className="space-y-3.5 pb-5 border-b border-stone-100">
                    <h3 className="text-xs font-mono font-black tracking-widest uppercase text-stone-900 flex items-center gap-1.5 select-none">
                      <Truck className="w-4 h-4 text-[#B76E79]" />
                      <span>Custom Delivery & Dispatch Zones</span>
                    </h3>
                    <div className="space-y-2">
                      {settings.shipping_zones.map((zone: any, idx: number) => (
                        <div key={zone.id} className="grid grid-cols-3 gap-3">
                          <input 
                            type="text" 
                            value={zone.region}
                            onChange={(e) => {
                              const updated = [...settings.shipping_zones];
                              updated[idx].region = e.target.value;
                              setSettings({...settings, shipping_zones: updated});
                            }}
                            className="bg-[#FAF9F6] border border-[#EAE3DC] p-2 rounded-xl text-xs"
                          />
                          <input 
                            type="number" 
                            value={zone.rate}
                            onChange={(e) => {
                              const updated = [...settings.shipping_zones];
                              updated[idx].rate = Number(e.target.value);
                              setSettings({...settings, shipping_zones: updated});
                            }}
                            className="bg-[#FAF9F6] border border-[#EAE3DC] p-2 rounded-xl text-xs font-mono font-bold"
                          />
                          <input 
                            type="text" 
                            value={zone.estDays}
                            onChange={(e) => {
                              const updated = [...settings.shipping_zones];
                              updated[idx].estDays = e.target.value;
                              setSettings({...settings, shipping_zones: updated});
                            }}
                            className="bg-[#FAF9F6] border border-[#EAE3DC] p-2 rounded-xl text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Taxes vat controls */}
                  <div className="space-y-3.5 pb-5 border-b border-stone-100">
                    <h3 className="text-xs font-mono font-black tracking-widest uppercase text-stone-900 flex items-center gap-1.5 select-none">
                      <Percent className="w-4 h-4 text-[#B76E79]" />
                      <span>Tax rates & VAT inclusions</span>
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider uppercase text-stone-500 font-bold">Nigeria VAT (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={settings.taxes_config.vat}
                          onChange={(e) => setSettings({
                            ...settings, 
                            taxes_config: { ...settings.taxes_config, vat: Number(e.target.value) }
                          })}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] p-2 rounded-xl text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider uppercase text-stone-500 font-bold">Customs Duties (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={settings.taxes_config.customsFee}
                          onChange={(e) => setSettings({
                            ...settings, 
                            taxes_config: { ...settings.taxes_config, customsFee: Number(e.target.value) }
                          })}
                          className="w-full bg-[#FAF9F6] border border-[#EAE3DC] p-2 rounded-xl text-xs font-mono"
                        />
                      </div>
                      <div className="flex items-center pt-5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={settings.taxes_config.inclusive}
                            onChange={(e) => setSettings({
                              ...settings, 
                              taxes_config: { ...settings.taxes_config, inclusive: e.target.checked }
                            })}
                            className="accent-[#B76E79]"
                          />
                          <span className="text-xs text-stone-600 font-light">Taxes inclusive in listed price</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Actions bar */}
                  <div className="pt-2 flex justify-end">
                    <button 
                      onClick={handleSaveSettings}
                      className="flex items-center gap-2 px-6 py-3 bg-stone-950 text-[#FAF6F2] hover:bg-stone-800 font-mono text-[10px] uppercase font-bold tracking-widest rounded-xl cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 text-[#B76E79]" />
                      <span>Save Config settings</span>
                    </button>
                  </div>
                </div>
              )}


            </>
          )}
        </div>
      </div>

      {/* =========================================================
                     MODULATE MODALS FOR PRODUCTS
         ========================================================= */}

      {/* Editing product detail modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-110 bg-stone-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 text-left shadow-2xl relative animate-scale-up border border-[#EAE3DC] overflow-y-auto max-h-[90vh]">
            <button 
              onClick={() => setEditingProduct(null)}
              className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-950"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-mono font-black tracking-wider uppercase text-stone-900 border-b border-stone-100 pb-3.5 mb-4 select-none">
              Modify Product Catalog details
            </h3>

            <div className="space-y-3.5 text-xs text-stone-800">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Product Name</label>
                  <input 
                    type="text" 
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Category</label>
                  <select 
                    value={uniqueCategories.includes(editingProduct.category) ? editingProduct.category : '_custom'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '_custom') {
                        setCustomEditCategoryInput(editingProduct.category !== 'apparel' && editingProduct.category !== 'shoes' && editingProduct.category !== 'fragrance' && editingProduct.category !== 'beauty' ? editingProduct.category : '');
                      }
                      setEditingProduct({...editingProduct, category: val});
                    }}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-mono"
                  >
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                    ))}
                    <option value="_custom">+ Add New Custom Category...</option>
                  </select>
                </div>

                {editingProduct.category === '_custom' && (
                  <div className="col-span-2 space-y-1 animate-fadeIn">
                    <label className="font-mono text-[9px] uppercase tracking-wider text-[#B76E79] font-bold">Enter Custom Category *</label>
                    <input 
                      type="text" 
                      placeholder="E.g., bags, activewear, accessories"
                      value={customEditCategoryInput}
                      onChange={(e) => setCustomEditCategoryInput(e.target.value)}
                      className="w-full bg-stone-50 border border-[#B76E79]/50 p-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-[#B76E79]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Price (₦ - Naira Only)</label>
                  <input 
                    type="number" 
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Luxury Tagline</label>
                  <input 
                    type="text" 
                    value={editingProduct.tagline}
                    onChange={(e) => setEditingProduct({...editingProduct, tagline: e.target.value})}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Restorative Description</label>
                <textarea 
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                  className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-1.5 border border-[#EAE3DC] p-3 rounded-2xl bg-stone-50/50">
                <div className="flex justify-between items-center mb-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-[#B76E79] font-bold">Display Product Image</label>
                  <span className="text-[8px] font-mono text-stone-400">UPLOAD FILE OR PASTE DIRECT LINK</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {/* Option 1: File Uploader */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-[#B76E79]/85 font-medium block">Option A: Upload File</span>
                    <label className="flex flex-col items-center justify-center border border-dashed border-stone-300 hover:border-[#B76E79] bg-white rounded-xl p-2.5 cursor-pointer transition-all hover:bg-stone-50 group min-h-[52px]">
                      <div className="flex flex-col items-center text-center">
                        <Upload className="w-4 h-4 text-stone-400 group-hover:text-[#B76E79]/80 mb-0.5" />
                        <span className="text-[9px] text-stone-500 font-sans group-hover:text-stone-700">Select Image File...</span>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*"
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              if (typeof reader.result === 'string') {
                                const links = [...editingProduct.images];
                                links[0] = reader.result;
                                setEditingProduct({...editingProduct, images: links});
                                triggerNotification('Image file stream imported successfully! 📸');
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Option 2: Image URL */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-[#B76E79]/85 font-medium block">Option B: Image Link URL</span>
                    <textarea 
                      rows={2}
                      placeholder="https://images.unsplash.com/..."
                      value={editingProduct.images[0] || ''}
                      onChange={(e) => {
                        const links = [...editingProduct.images];
                        links[0] = e.target.value;
                        setEditingProduct({...editingProduct, images: links});
                      }}
                      className="w-full bg-white border border-[#EAE3DC] p-2 rounded-xl font-mono text-[10px] leading-tight focus:outline-none focus:ring-1 focus:ring-stone-400 h-[52px]"
                    />
                  </div>
                </div>

                {/* Live Image Preview of what is currently selected or entered */}
                {editingProduct.images[0] && (
                  <div className="mt-1.5 flex items-center gap-2.5 bg-white p-2 border border-stone-200 rounded-xl select-none">
                    <div className="w-10 h-10 rounded-lg border overflow-hidden shrink-0 bg-stone-100">
                      <img 
                        src={editingProduct.images[0]} 
                        alt="Preview" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1548624149-f55e039bf4d1?auto=format&fit=crop&w=800&q=80';
                        }}
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-emerald-600 font-mono font-bold block uppercase flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                        Pre-verification Loaded
                      </span>
                      <p className="text-[8px] text-stone-400 truncate max-w-[280px]">
                        {editingProduct.images[0].startsWith('data:') ? 'Local Image (Base64 data stream)' : editingProduct.images[0]}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={editingProduct.isNew || false}
                    onChange={(e) => setEditingProduct({...editingProduct, isNew: e.target.checked})}
                    className="accent-[#B76E79]"
                  />
                  <span>Mark as "New Release"</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={editingProduct.isBestSeller || false}
                    onChange={(e) => setEditingProduct({...editingProduct, isBestSeller: e.target.checked})}
                    className="accent-[#B76E79]"
                  />
                  <span>Mark as "Store Best Seller"</span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2.5">
                <button 
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-stone-100 text-stone-600 hover:bg-stone-200 text-xs font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer"
                >
                  Discard
                </button>
                <button 
                  onClick={handleSaveProductEdit}
                  className="px-4.5 py-2 bg-stone-950 text-[#FAF6F2] hover:bg-stone-800 text-xs font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4 text-[#B76E79]" />
                  <span>Execute changes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Product Creator modal */}
      {isNewProductModalOpen && (
        <div className="fixed inset-0 z-110 bg-stone-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 text-left shadow-2xl relative animate-scale-up border border-[#EAE3DC] overflow-y-auto max-h-[90vh]">
            <button 
              onClick={() => setIsNewProductModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-950"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-mono font-black tracking-wider uppercase text-stone-900 border-b border-stone-100 pb-3.5 mb-4 select-none">
              Add products to active catalog
            </h3>

            <div className="space-y-3.5 text-xs text-stone-800">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Product Name *</label>
                  <input 
                    type="text" 
                    placeholder="E.g., Amber Clay Mask"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Category</label>
                  <select 
                    value={newProduct.category || 'apparel'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '_custom') {
                        setCustomCategoryInput('');
                      }
                      setNewProduct({...newProduct, category: val});
                    }}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-mono"
                  >
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                    ))}
                    <option value="_custom">+ Add New Custom Category...</option>
                  </select>
                </div>

                {newProduct.category === '_custom' && (
                  <div className="col-span-2 space-y-1 animate-fadeIn">
                    <label className="font-mono text-[9px] uppercase tracking-wider text-[#B76E79] font-bold">Enter Custom Category *</label>
                    <input 
                      type="text" 
                      placeholder="E.g., bags, activewear, accessories"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full bg-stone-50 border border-[#B76E79]/50 p-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-[#B76E79]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Product Selling Price (₦) *</label>
                  <input 
                    type="number" 
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Luxury Tagline *</label>
                  <input 
                    type="text" 
                    placeholder="E.g., Purify, Balance & Hydrate"
                    value={newProduct.tagline}
                    onChange={(e) => setNewProduct({...newProduct, tagline: e.target.value})}
                    className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold">Restorative Description</label>
                <textarea 
                  rows={3}
                  placeholder="Draft full ingredients and application guide..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full bg-stone-50 border border-[#EAE3DC] p-2.5 rounded-xl text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-1.5 border border-[#EAE3DC] p-3 rounded-2xl bg-stone-50/50">
                <div className="flex justify-between items-center mb-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-[#B76E79] font-bold">Display Product Image</label>
                  <span className="text-[8px] font-mono text-stone-400">UPLOAD FILE OR PASTE DIRECT LINK</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {/* Option 1: File Uploader */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-[#B76E79]/85 font-medium block">Option A: Upload File</span>
                    <label className="flex flex-col items-center justify-center border border-dashed border-stone-300 hover:border-[#B76E79] bg-white rounded-xl p-2.5 cursor-pointer transition-all hover:bg-stone-50 group min-h-[52px]">
                      <div className="flex flex-col items-center text-center">
                        <Upload className="w-4 h-4 text-stone-400 group-hover:text-[#B76E79]/80 mb-0.5" />
                        <span className="text-[9px] text-stone-500 font-sans group-hover:text-stone-700">Select Image File...</span>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*"
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              if (typeof reader.result === 'string') {
                                setNewProduct({...newProduct, images: [reader.result]});
                                triggerNotification('Image file stream imported successfully! 📸');
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Option 2: Image URL */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-[#B76E79]/85 font-medium block">Option B: Image Link URL</span>
                    <textarea 
                      rows={2}
                      placeholder="https://images.unsplash.com/..."
                      value={newProduct.images?.[0] || ''}
                      onChange={(e) => setNewProduct({...newProduct, images: [e.target.value]})}
                      className="w-full bg-white border border-[#EAE3DC] p-2 rounded-xl font-mono text-[10px] leading-tight focus:outline-none focus:ring-1 focus:ring-stone-400 h-[52px]"
                    />
                  </div>
                </div>

                {/* Live Image Preview of what is currently selected or entered */}
                {newProduct.images?.[0] && (
                  <div className="mt-1.5 flex items-center gap-2.5 bg-white p-2 border border-stone-200 rounded-xl select-none">
                    <div className="w-10 h-10 rounded-lg border overflow-hidden shrink-0 bg-stone-100">
                      <img 
                        src={newProduct.images[0]} 
                        alt="Preview" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1548624149-f55e039bf4d1?auto=format&fit=crop&w=800&q=80';
                        }}
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-emerald-600 font-mono font-bold block uppercase flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Pre-verification Loaded
                      </span>
                      <p className="text-[8px] text-stone-400 truncate max-w-[280px]">
                        {newProduct.images[0].startsWith('data:') ? 'Local Image (Base64 data stream)' : newProduct.images[0]}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={newProduct.isNew || false}
                    onChange={(e) => setNewProduct({...newProduct, isNew: e.target.checked})}
                    className="accent-[#B76E79]"
                  />
                  <span>Mark as "New Release"</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={newProduct.isBestSeller || false}
                    onChange={(e) => setNewProduct({...newProduct, isBestSeller: e.target.checked})}
                    className="accent-[#B76E79]"
                  />
                  <span>Mark as "Store Best Seller"</span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2.5">
                <button 
                  onClick={() => setIsNewProductModalOpen(false)}
                  className="px-4 py-2 bg-stone-100 text-stone-600 hover:bg-stone-200 text-xs font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateProduct}
                  className="px-4.5 py-2 bg-stone-950 text-[#FAF6F2] hover:bg-stone-800 text-xs font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4 text-[#B76E79]" />
                  <span>Add Article to Ledger</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Premium Branded Custom Dialog Modal */}
      {customDialog && customDialog.isOpen && (
        <div className="fixed inset-0 z-120 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs select-none animate-fadeIn">
          <div className="bg-[#FCFAF8] rounded-3xl border border-[#EAE3DC] p-6 max-w-sm w-full text-center shadow-2xl relative animate-scale-up">
            <div className="w-12 h-12 rounded-full bg-[#FAF6F2] flex items-center justify-center mx-auto mb-4 border border-[#EAE3DC]">
              {customDialog.type === 'confirm' ? (
                <AlertCircle className="w-6 h-6 text-[#B76E79]" />
              ) : (
                <Check className="w-6 h-6 text-emerald-600" />
              )}
            </div>
            
            <h4 className="text-sm font-mono font-black tracking-wider uppercase text-stone-900 mb-2">
              {customDialog.title}
            </h4>
            
            <p className="text-xs text-stone-600 font-sans leading-relaxed mb-6 font-medium">
              {customDialog.message}
            </p>
            
            <div className="flex gap-3 justify-center font-mono text-[10px] font-bold tracking-wider uppercase">
              {customDialog.type === 'confirm' ? (
                <>
                  <button
                    onClick={() => setCustomDialog(null)}
                    className="px-4.5 py-2.5 rounded-xl border border-[#EAE3DC] text-stone-600 hover:bg-stone-100 cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (customDialog.onConfirm) customDialog.onConfirm();
                      setCustomDialog(null);
                    }}
                    className="px-4.5 py-2.5 rounded-xl bg-[#B76E79] hover:bg-[#A35E68] text-white cursor-pointer transition-colors"
                  >
                    Confirm Action
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setCustomDialog(null)}
                  className="px-6 py-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 text-white cursor-pointer transition-colors"
                >
                  Acknowledge
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

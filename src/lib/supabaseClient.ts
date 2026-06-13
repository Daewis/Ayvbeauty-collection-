import { createClient } from '@supabase/supabase-js';
import { Product, CustomerDetails } from '../types';
import { PRODUCTS } from '../data/products';

// Read Environment Variables for Supabase
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// True if configured with non-empty, valid, non-placeholder values
export const isSupabaseConfigured = (() => {
  const url = (supabaseUrl || '').trim();
  const key = (supabaseAnonKey || '').trim();
  
  if (!url || !key) return false;
  
  // Must be a valid absolute HTTP or HTTPS URL
  if (!url.startsWith('https://') && !url.startsWith('http://')) return false;
  
  // Check for common placeholders
  const lowerUrl = url.toLowerCase();
  const lowerKey = key.toLowerCase();
  
  const placeholders = [
    'your_supabase',
    'your_subapase',
    'your_anon',
    'your-project',
    'placeholder',
    'supabase_url',
    'anon_key',
    'example.com'
  ];
  
  for (const placeholder of placeholders) {
    if (lowerUrl.includes(placeholder) || lowerKey.includes(placeholder)) {
      return false;
    }
  }
  
  return true;
})();

// Initialize Supabase Client if possible (guard to avoid runtime crash)
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// ==========================================
// SEED DATA FOR INTERACTIVE PRE-SETTINGS
// ==========================================

const DEFAULT_CUSTOMERS = [
  {
    id: 'c1',
    fullName: 'Florence Olamide',
    phone: '+234 803 111 2233',
    address: 'Block C, Luxury Palms Estates',
    city: 'Lekki, Lagos',
    companyName: 'Luxe Salon Group Ltd',
    tier: 'B2B Platinum Partner',
    totalSpent: 1850000,
    ordersCount: 14
  },
  {
    id: 'c2',
    fullName: 'Chidi Emmanuel',
    phone: '+234 815 444 5566',
    address: 'Apartment 4B, Hermitage Avenue',
    city: 'Wuse II, Abuja',
    companyName: 'Muna Cosmetics Inc.',
    tier: 'B2B Gold wholesale',
    totalSpent: 980000,
    ordersCount: 8
  },
  {
    id: 'c3',
    fullName: 'Aminat Lawal',
    phone: '+234 902 777 8899',
    address: 'No. 12, Gwarinpa Boulevard',
    city: 'Gwarinpa, Abuja',
    companyName: '',
    tier: 'VIP Retail Client',
    totalSpent: 345000,
    ordersCount: 4
  },
  {
    id: 'c4',
    fullName: 'Jane Doe',
    phone: '+234 701 999 8888',
    address: '45 Marina Crescent',
    city: 'Victoria Island, Lagos',
    companyName: 'Glitz & Glam Distributors',
    tier: 'B2B Elite Distributor',
    totalSpent: 2450000,
    ordersCount: 22
  }
];

const DEFAULT_CONTENT = {
  heroTitle: 'The ultimate finishing touch\nto your daily look.',
  heroSubtitle: 'Discover curated apparel, signature fragrances, and footwear designed to make heads turn. Welcome to AY Beauty Collections.',
  promoBanner: 'Free shipping on orders over ₦75,000 | Instantly Checkout via WhatsApp, Telegram & Instagram',
  activeCampaign: 'Step into your power. Dress for your success. ✨'
};

const DEFAULT_ANALYTICS = {
  views: 14205,
  orders: 438,
  revenue: 28450000,
  conversionRate: 3.08,
  chartData: [
    { name: 'Jan', sales: 3200000, traffic: 1200 },
    { name: 'Feb', sales: 4500000, traffic: 1800 },
    { name: 'Mar', sales: 5120000, traffic: 2200 },
    { name: 'Apr', sales: 6100000, traffic: 2900 },
    { name: 'May', sales: 9530000, traffic: 4100 },
    { name: 'Jun', sales: 12450000, traffic: 5800 },
  ]
};

const DEFAULT_SETTINGS = {
  payment_methods: {
    bankTransfer: true,
    whatsAppPay: true,
    paystack: false,
    cashOnDelivery: true,
    notes: 'Access Bank: 0123456789 (AY BEAUTY COLLECTIONS CO)'
  },
  shipping_zones: [
    { id: 'sz1', region: 'Lagos Island & Lekki', rate: 2500, estDays: '1-2 Days' },
    { id: 'sz2', region: 'Abuja & Port Harcourt', rate: 4500, estDays: '2-4 Days' },
    { id: 'sz3', region: 'Other Nigerian states', rate: 6000, estDays: '3-7 Days' },
  ],
  staff_permissions: [
    { role: 'Administrator', user: 'admin@aybeauty.com', writeAccess: true },
    { role: 'Store Manager', user: 'manager@aybeauty.com', writeAccess: true },
    { role: 'Inventory clerk', user: 'clerk@aybeauty.com', writeAccess: false },
  ],
  taxes_config: {
    vat: 7.5,
    customsFee: 2.5,
    inclusive: true
  }
};

// LocalStorage Persistence Fallback Functions
const getLocalData = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data) as T;
  } catch (e) {
    return defaultValue;
  }
};

const setLocalData = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Initialize Fallback state
if (!localStorage.getItem('ay_products')) {
  localStorage.setItem('ay_products', JSON.stringify(PRODUCTS));
}
if (!localStorage.getItem('ay_customers')) {
  localStorage.setItem('ay_customers', JSON.stringify(DEFAULT_CUSTOMERS));
}
if (!localStorage.getItem('ay_content')) {
  localStorage.setItem('ay_content', JSON.stringify(DEFAULT_CONTENT));
}
if (!localStorage.getItem('ay_analytics')) {
  localStorage.setItem('ay_analytics', JSON.stringify(DEFAULT_ANALYTICS));
}
if (!localStorage.getItem('ay_store_settings')) {
  localStorage.setItem('ay_store_settings', JSON.stringify(DEFAULT_SETTINGS));
}

// ==========================================
// UNIFIED INTEGRATED DATA SERVICE
// ==========================================

export const dbService = {
  // PRODUCTS MANAGEMENT
  async getProducts(): Promise<Product[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('name', { ascending: true });
        if (error) throw error;
        if (data && data.length > 0) return data as Product[];
      } catch (err) {
        console.warn('Supabase products fetch failed, using fallback database:', err);
      }
    }
    return getLocalData<Product[]>('ay_products', PRODUCTS);
  },

  async saveProduct(product: Product, isNewItem: boolean): Promise<Product> {
    if (isSupabaseConfigured && supabase) {
      try {
        let result;
        if (isNewItem) {
          result = await supabase.from('products').insert([product]).select();
        } else {
          result = await supabase.from('products').update(product).eq('id', product.id).select();
        }
        if (result.error) throw result.error;
        if (result.data && result.data[0]) return result.data[0] as Product;
      } catch (err) {
        console.warn('Supabase product save failed, performing fallback local save:', err);
      }
    }

    // Local Fallback
    const localProds = getLocalData<Product[]>('ay_products', PRODUCTS);
    if (isNewItem) {
      const exists = localProds.find(p => p.id === product.id);
      if (exists) {
        // regenerate safe id if clashes
        product.id = 'p_' + Date.now();
      }
      localProds.push(product);
    } else {
      const idx = localProds.findIndex(p => p.id === product.id);
      if (idx !== -1) {
        localProds[idx] = product;
      } else {
        localProds.push(product);
      }
    }
    setLocalData('ay_products', localProds);
    return product;
  },

  async deleteProduct(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        return true;
      } catch (err) {
        console.warn('Supabase product delete failed, performing local delete:', err);
      }
    }

    const localProds = getLocalData<Product[]>('ay_products', PRODUCTS);
    const updated = localProds.filter(p => p.id !== id);
    setLocalData('ay_products', updated);
    return true;
  },

  // CUSTOMERS & B2B PROFILES
  async getCustomers() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('customers').select('*');
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (err) {
        console.warn('Supabase customers fetch failed, using local database:', err);
      }
    }
    return getLocalData('ay_customers', DEFAULT_CUSTOMERS);
  },

  async saveCustomer(customer: any, isNewCustomer: boolean) {
    if (isSupabaseConfigured && supabase) {
      try {
        let res;
        if (isNewCustomer) {
          res = await supabase.from('customers').insert([customer]).select();
        } else {
          res = await supabase.from('customers').update(customer).eq('id', customer.id).select();
        }
        if (res.error) throw res.error;
        if (res.data && res.data[0]) return res.data[0];
      } catch (err) {
        console.warn('Supabase customer save failed, using local fallback:', err);
      }
    }

    const localCust = getLocalData<any[]>('ay_customers', DEFAULT_CUSTOMERS);
    if (isNewCustomer) {
      customer.id = 'c_' + Date.now();
      localCust.push(customer);
    } else {
      const idx = localCust.findIndex(c => c.id === customer.id);
      if (idx !== -1) {
        localCust[idx] = customer;
      } else {
        localCust.push(customer);
      }
    }
    setLocalData('ay_customers', localCust);
    return customer;
  },

  async deleteCustomer(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('customers').delete().eq('id', id);
        if (error) throw error;
        return true;
      } catch (err) {
        console.warn('Supabase customer delete failed, performing local delete:', err);
      }
    }

    const localCust = getLocalData<any[]>('ay_customers', DEFAULT_CUSTOMERS);
    const updated = localCust.filter(c => c.id !== id);
    setLocalData('ay_customers', updated);
    return true;
  },

  // STOREFRONT CONTENT EDITING
  async getContent() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('content_configs').select('*');
        if (error) throw error;
        if (data && data.length > 0) {
          // Map array to object
          const contentObj: Record<string, string> = {};
          data.forEach(item => {
            contentObj[item.key] = item.value;
          });
          return { ...DEFAULT_CONTENT, ...contentObj };
        }
      } catch (err) {
        console.warn('Supabase content config failed, using local presets:', err);
      }
    }
    return getLocalData('ay_content', DEFAULT_CONTENT);
  },

  async saveContent(content: typeof DEFAULT_CONTENT) {
    if (isSupabaseConfigured && supabase) {
      try {
        const rows = Object.entries(content).map(([key, value]) => ({ key, value }));
        const { error } = await supabase.from('content_configs').upsert(rows);
        if (error) throw error;
      } catch (err) {
        console.warn('Supabase content upsert failed, using local save:', err);
      }
    }
    setLocalData('ay_content', content);
    return content;
  },

  // GRAPH CODES & ANALYTICS DATA
  async getAnalytics() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('analytics_reports').select('*').single();
        if (error) throw error;
        if (data) return data;
      } catch (err) {
        console.warn('Supabase analytics fetch failed, using fallback data:', err);
      }
    }
    return getLocalData('ay_analytics', DEFAULT_ANALYTICS);
  },

  async registerStorefrontView() {
    const analytics = getLocalData<typeof DEFAULT_ANALYTICS>('ay_analytics', DEFAULT_ANALYTICS);
    analytics.views += 1;
    analytics.conversionRate = parseFloat(((analytics.orders / analytics.views) * 100).toFixed(2));
    setLocalData('ay_analytics', analytics);
  },

  async registerStorefrontOrder(orderValue: number) {
    const analytics = getLocalData<typeof DEFAULT_ANALYTICS>('ay_analytics', DEFAULT_ANALYTICS);
    analytics.orders += 1;
    analytics.revenue += orderValue;
    analytics.conversionRate = parseFloat(((analytics.orders / analytics.views) * 100).toFixed(2));
    // update current month in chartData
    if (analytics.chartData && analytics.chartData.length > 0) {
      const curIdx = analytics.chartData.length - 1;
      analytics.chartData[curIdx].sales += orderValue;
    }
    setLocalData('ay_analytics', analytics);
  },

  // STORE GLOBAL SETTINGS
  async getSettings() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('store_settings').select('*').single();
        if (error) throw error;
        if (data) return data;
      } catch (err) {
        console.warn('Supabase settings fetch failed, using fallback settings:', err);
      }
    }
    return getLocalData('ay_store_settings', DEFAULT_SETTINGS);
  },

  async saveSettings(settings: typeof DEFAULT_SETTINGS) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('store_settings').upsert({ id: 'global_config', ...settings });
        if (error) throw error;
      } catch (err) {
        console.warn('Supabase settings save failed, using local fallback:', err);
      }
    }
    setLocalData('ay_store_settings', settings);
    return settings;
  }
};

// ==========================================
// UNIFIED AUTH SERVICE
// ==========================================

export interface UserSession {
  email: string | null;
  role: 'admin' | 'buyer' | null;
}

export const authService = {
  async signUp(email: string, password: string): Promise<{ user: any; error: string | null }> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        const userEmail = data.user?.email || email.toLowerCase();
        const role = (userEmail.toLowerCase().includes('admin') || userEmail.toLowerCase() === 'davidabokunwa@gmail.com') ? 'admin' : 'buyer';
        const sessionData: UserSession = { email: userEmail, role };
        setLocalData<UserSession>('ay_current_session', sessionData);
        return { user: data.user, error: null };
      } catch (err: any) {
        return { user: null, error: err.message || 'Supabase Auth Sign up error' };
      }
    }

    // Local authentication fallback
    const users = getLocalData<any[]>('ay_auth_users', [
      { email: 'admin@aybeauty.com', password: 'admin123', role: 'admin' },
      { email: 'buyer@aybeauty.com', password: 'password123', role: 'buyer' },
      { email: 'davidabokunwa@gmail.com', password: '@aybeauty', role: 'admin' }
    ]);

    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { user: null, error: 'User already exists with this email address.' };
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      email: email.toLowerCase(),
      password, // In simulated mode, we store plainly since it is local ONLY
      role: (email.toLowerCase().includes('admin') || email.toLowerCase() === 'davidabokunwa@gmail.com') ? 'admin' : 'buyer'
    };

    users.push(newUser);
    setLocalData('ay_auth_users', users);

    // Auto set current session
    setLocalData<UserSession>('ay_current_session', { email: newUser.email, role: newUser.role as 'admin' | 'buyer' });
    return { user: newUser, error: null };
  },

  async signIn(email: string, password: string): Promise<{ user: any; error: string | null }> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const userEmail = data.user?.email || email.toLowerCase();
        const role = (userEmail.toLowerCase().includes('admin') || userEmail.toLowerCase() === 'davidabokunwa@gmail.com') ? 'admin' : 'buyer';
        const sessionData: UserSession = { email: userEmail, role };
        setLocalData<UserSession>('ay_current_session', sessionData);
        return { user: { ...data.user, role }, error: null };
      } catch (err: any) {
        return { user: null, error: err.message || 'Invalid credentials' };
      }
    }

    // Local authentication fallback
    const users = getLocalData<any[]>('ay_auth_users', [
      { email: 'admin@aybeauty.com', password: 'admin123', role: 'admin' },
      { email: 'buyer@aybeauty.com', password: 'password123', role: 'buyer' },
      { email: 'davidabokunwa@gmail.com', password: '@aybeauty', role: 'admin' }
    ]);

    const verifiedUser = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!verifiedUser) {
      return { user: null, error: 'Invalid email or password. Hint: Try davidabokunwa@gmail.com / @aybeauty or register a new one.' };
    }

    const sessionData: UserSession = { email: verifiedUser.email, role: verifiedUser.role };
    setLocalData<UserSession>('ay_current_session', sessionData);
    return { user: verifiedUser, error: null };
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('ay_current_session');
  },

  getCurrentSession(): UserSession {
    return getLocalData<UserSession>('ay_current_session', { email: null, role: null });
  }
};

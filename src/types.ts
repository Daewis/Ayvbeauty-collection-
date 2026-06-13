export interface Product {
  id: string;
  name: string;
  tagline: string;
  price: number;
  category: string;
  images: string[];
  description: string;
  benefits: string[];
  variants?: {
    type: string; // e.g., 'Shade' or 'Size'
    options: string[];
  };
  rating: number;
  reviewsCount: number;
  isNew?: boolean;
  isBestSeller?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string; // variant option selected, e.g. "Classic Red" or "50ml"
}

export type SocialPlatform = 'whatsapp' | 'telegram' | 'instagram' | 'tiktok';

export interface SocialConfig {
  id: SocialPlatform;
  name: string;
  icon: string;
  username: string; // e.g., WhatsApp phone number or Telegram handler
  instructions: string;
  colorClass: string;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
}

import { Product, SocialConfig } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Tailored Tweed Wrap Blazer',
    tagline: 'Lagos Studio Cut, Structured Power',
    price: 85000,
    category: 'apparel',
    images: [
      'https://images.unsplash.com/photo-1548624149-f55e039bf4d1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'A commanding, elegant wrap blazer made with high-quality tweed. Designed for boardrooms, high-level business dinners, or high-ambition days of building empires.',
    benefits: [
      'Premium Lagos-tailored elegant finishes',
      'Structured shoulders for a powerful silhouette',
      'Flattering adjustable side wrap tie',
      'Soft breathable lining, perfect for tropical climates'
    ],
    rating: 4.8,
    reviewsCount: 128,
    isBestSeller: true,
    isNew: false,
    variants: {
      type: 'Size',
      options: ['S', 'M', 'L', 'XL']
    }
  },
  {
    id: 'p2',
    name: 'Saffron Silk Halter Dress',
    tagline: 'Sunset Flow Edition',
    price: 62000,
    category: 'apparel',
    images: [
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Sunkissed botanical elegance meets pure silk flows. Designed for breezy weekend luxury brunches, artistic vernissages, or date nights under Lekki stars.',
    benefits: [
      '100% genuine lightweight flowy silk fabric',
      'Rich dynamic sunset hue',
      'Adjustable halter neck clasp',
      'Fully lined interior luxury finish'
    ],
    variants: {
      type: 'Size',
      options: ['XS', 'S', 'M', 'L']
    },
    rating: 4.9,
    reviewsCount: 245,
    isBestSeller: true,
    isNew: true
  },
  {
    id: 'p3',
    name: 'Milanese Leather Block Heels',
    tagline: 'Ergonomic Heights, Full-Grain Luxury',
    price: 74000,
    category: 'shoes',
    images: [
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Italian full-grain calfskin leather footbeds hand-built onto comfortable, robust blocks. Ready to help you command any board meeting or elite evening gala.',
    benefits: [
      'Premium double-cushioned memory-foam insole',
      'Genuine sleek full-grain calfskin leather',
      'Sturdy 3-inch slip-resistant blocks',
      'Scratch-resistant outsole'
    ],
    variants: {
      type: 'Euro Size',
      options: ['37', '38', '39', '40', '41']
    },
    rating: 4.7,
    reviewsCount: 89,
    isBestSeller: false,
    isNew: true
  },
  {
    id: 'p4',
    name: 'Sleek Pointed Satin Mules',
    tagline: 'Effortless Slip-On Opulence',
    price: 58000,
    category: 'shoes',
    images: [
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Minimalist pointed mules covered in lustrous botanical satin and meticulous embroidery. Slip them on to elevate denim sets or complement evening gowns.',
    benefits: [
      'Lustrous high-performance wear satin fabric',
      'Comfortable breathable soft leather lining',
      'Excellent cushioned arch-supports',
      'Delicate hand-aligned elegant embroidery'
    ],
    variants: {
      type: 'Euro Size',
      options: ['36', '37', '38', '39', '40']
    },
    rating: 4.6,
    reviewsCount: 72,
    isBestSeller: false,
    isNew: false
  },
  {
    id: 'p5',
    name: "L'Ambre Elixir Eau de Parfum",
    tagline: 'An Intimate Story Untold',
    price: 133500,
    category: 'fragrance',
    images: [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'An elegant, sensual blend of warm amber, blooming night jasmine, and toasted vanilla bean, finished with fresh bergamot notes. Highly concentrated and cold-aged.',
    benefits: [
      'Complex evolving rich olfactory projection levels',
      'Premium concentration lasting over 10 hours',
      'Weighted luxury magnetic-cap bottle',
      'Artisanal batch processed'
    ],
    variants: {
      type: 'Size',
      options: ['50ml', '100ml (+ ₦60,000)']
    },
    rating: 4.9,
    reviewsCount: 165,
    isBestSeller: true,
    isNew: false
  },
  {
    id: 'p6',
    name: 'Nocturnal Bloom Velvet Cologne',
    tagline: 'Mysterious, Magnetic, Floral Woodsy',
    price: 142500,
    category: 'fragrance',
    images: [
      'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1528740561666-ac2479dc080f?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Our boldest signature fragrance. Nocturnal Bloom weaves together sandalwood, smoked patchouli, and black rose absolute, leaving behind unforgettable mystery trails.',
    benefits: [
      'Exotic woodsy-floral gender-neutral formulation',
      'Extremely high sillage retention (12+ hours)',
      'Sustainably harvested cold-press essential oils',
      'Elegant heavy-bottomed glass display packaging'
    ],
    variants: {
      type: 'Size',
      options: ['50ml', '100ml (+ ₦67,500)']
    },
    rating: 4.8,
    reviewsCount: 198,
    isBestSeller: false,
    isNew: false
  },
  {
    id: 'p7',
    name: 'Velvet Satin Matte Lipstick',
    tagline: 'High-Impact Pigment, Featherlight Feel',
    price: 36750,
    category: 'beauty',
    images: [
      'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Coat your lips in rich, ultra-comfortable satin matte pigment. Infused with shea butter and jojoba seed oil, this weightless formula stays put for up to 12 hours.',
    benefits: [
      'Intense, deep hydration with lip-loving organic oils',
      'Fully transfer-resistant, long-wear performance',
      'Satin-matte velvet finish with an easy glide',
      'Cruelty-free and vegan certification'
    ],
    variants: {
      type: 'Shade',
      options: ['Classic Crimson', 'Rosewood Mood', 'Nude Perfection', 'Sunset Coral']
    },
    rating: 4.9,
    reviewsCount: 110,
    isBestSeller: true,
    isNew: true
  },
  {
    id: 'p8',
    name: 'Seamless Blur Setting Powder',
    tagline: 'Airbrushed Finish, Zero Flashback',
    price: 39000,
    category: 'beauty',
    images: [
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'An ultra-fine milled setting powder that absorbs oil while scattering light for a soft-focus, line-blurring skin finish. Keeps makeup flawless for 16 hours with zero flashback.',
    benefits: [
      'Blocks oiliness and sets cream foundation seamlessly',
      'Enriched with organic squalane to prevent dry styling',
      'Provides an optical soft-focus finish',
      'Includes premium plush applications puff'
    ],
    variants: {
      type: 'Shade',
      options: ['Translucent Light', 'Medium Golden', 'Deep Honey']
    },
    rating: 4.7,
    reviewsCount: 94,
    isBestSeller: false,
    isNew: false
  }
];

export const SOCIAL_PLATFORMS: SocialConfig[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: 'MessageSquare',
    username: '+2348030001122',
    instructions: 'Send your ordered items and details in a pre-formatted template. We will reply instantly with payment instructions. (Instant Order Confirm)',
    colorClass: 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-400 text-white'
  },
  {
    id: 'telegram',
    name: 'Telegram',
    icon: 'Send',
    username: 'aybeauty_collection_bot',
    instructions: 'Starts an interactive direct order with our Telegram representative. We will verify your items and dispatch instantly. (Fast & Secure)',
    colorClass: 'bg-sky-500 hover:bg-sky-600 focus:ring-sky-400 text-white'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: 'Instagram',
    username: 'ay.beauty.collection',
    instructions: 'Opens our Instagram DM. Copy the order invoice and send it to our official handle for a personalized lifestyle beauty consultation and delivery arrangement. (1-on-1 Consult)',
    colorClass: 'bg-pink-600 hover:bg-pink-700 focus:ring-pink-500 text-white'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: 'Video',
    username: 'ay.beauty.collection',
    instructions: 'Opens our TikTok Profile. Direct Message our customer specialists with your formatted invoice. Enjoy exclusive TikTok live discount coupons! (Community Specials)',
    colorClass: 'bg-zinc-900 hover:bg-zinc-800 focus:ring-zinc-700 text-white'
  }
];

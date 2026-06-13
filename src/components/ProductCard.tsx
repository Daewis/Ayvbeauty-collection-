import React from 'react';
import { Heart, Eye, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant?: string) => void;
  isLiked: boolean;
  onToggleLike: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onAddToCart,
  isLiked,
  onToggleLike,
}) => {
  
  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultVariant = product.variants ? product.variants.options[0] : undefined;
    onAddToCart(product, defaultVariant);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, cubicBezier: [0.16, 1, 0.3, 1] }}
      className="group relative bg-[#FCFCFB] border border-[#EAE3DC] rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:border-[#B76E79]/40 transition-all duration-500 flex flex-col h-full"
    >
      {/* Product Image Stage */}
      <div 
        className="relative overflow-hidden aspect-[4/5] bg-stone-50 cursor-pointer"
        onClick={() => onQuickView(product)}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {/* Brand Subtle Overlay Darkening */}
        <div className="absolute inset-0 bg-stone-950/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Dynamic Scent-Trail Hover Effect for Fragrance */}
        {product.category === 'fragrance' && (
          <div className="absolute inset-x-0 -bottom-12 h-36 bg-gradient-to-t from-rose-100/40 via-[#B76E79]/15 to-transparent blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none group-hover:animate-pulse z-0" />
        )}
        
        {product.category === 'fragrance' && (
          <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#B76E79]/20 transition-all duration-700 pointer-events-none rounded-2xl z-10" />
        )}

        {/* Dynamic Badge Overlays */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10 pointer-events-none">
          {product.isBestSeller && (
            <span className="bg-stone-950 text-stone-100 text-[9px] font-sans font-bold tracking-widest px-3 py-1 rounded-sm uppercase shadow-xs">
              BESTSELLER
            </span>
          )}
          {product.isNew && (
            <span className="bg-[#B76E79] text-white text-[9px] font-sans font-bold tracking-widest px-3 py-1 rounded-sm uppercase shadow-xs">
              NEW
            </span>
          )}
        </div>

        {/* Quick Interaction Overlays with Smooth Slide/Fade */}
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2.5 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            title="Quick View"
            className="p-3 bg-white/95 text-stone-900 rounded-full shadow-lg hover:bg-stone-950 hover:text-white transition-all scale-95 hover:scale-100"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleQuickAdd}
            title="Add to Cart"
            className="p-3 bg-white/95 text-stone-900 rounded-full shadow-lg hover:bg-stone-950 hover:text-white transition-all scale-95 hover:scale-100"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>

        {/* Floating Wishlist Heart */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleLike();
          }}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 hover:bg-white text-stone-900 hover:text-[#B76E79] shadow-xs hover:shadow-md z-10 outline-none transition-all active:scale-90"
          aria-label={isLiked ? "Remove wishlist" : "Add to wishlist"}
        >
          <Heart className={`w-4 h-4 transition-transform ${isLiked ? 'fill-[#B76E79] text-[#B76E79] scale-110' : 'text-stone-700'}`} />
        </button>
      </div>

      {/* Product Details Section */}
      <div className="p-5 flex flex-col flex-grow">
        <span className="text-[9px] font-mono font-bold tracking-widest text-[#B76E79] uppercase">
          {product.category}
        </span>
        
        <h3 
          className="mt-1.5 font-serif text-[15px] font-semibold text-stone-950 cursor-pointer hover:text-[#B76E79] line-clamp-1 transition-colors leading-snug"
          onClick={() => onQuickView(product)}
        >
          {product.name}
        </h3>
        
        <p className="text-[11px] text-stone-500 mt-1 line-clamp-2 leading-relaxed h-[34px]">
          {product.tagline}
        </p>

        {/* Rating and Reviews */}
        <div className="flex items-center gap-1.5 mt-3 select-none">
          <div className="flex items-center text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="text-xs font-bold text-stone-850 font-mono">{product.rating}</span>
          <span className="text-[10px] text-stone-400">({product.reviewsCount} verified reviews)</span>
        </div>

        {/* Footer info: Price + Select Option Indicators */}
        <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-sm font-bold text-stone-955 font-mono tracking-tight">
              {formatPrice(product.price)}
            </span>
            {product.variants && (
              <span className="block text-[8px] font-mono tracking-wider text-rose-500/80 uppercase mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                {product.variants.options.length} {product.variants.type}s
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            className="text-[10px] font-bold text-stone-900 hover:text-white uppercase tracking-widest flex items-center gap-1.5 bg-stone-100 hover:bg-stone-950 px-3.5 py-2.5 rounded-full border border-stone-200/50 hover:border-stone-950 transition-all shrink-0 select-none cursor-pointer"
          >
            <span>+ ADD</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;

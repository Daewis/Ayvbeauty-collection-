import React from 'react';
import { X, ShoppingCart, Heart, Trash2 } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlist: Product[];
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product, variant?: string) => void;
}

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlist,
  onToggleWishlist,
  onAddToCart,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  const handleMoveToCart = (product: Product) => {
    const defaultVariant = product.variants ? product.variants.options[0] : undefined;
    onAddToCart(product, defaultVariant);
    onToggleWishlist(product); // Remove from wishlist on move
  };

  return (
    <div id="wishlist-drawer" className="fixed inset-y-0 right-0 z-50 flex max-w-full pl-10">
      {/* Smooth Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="relative w-screen max-w-md bg-[#FAF9F6] shadow-2xl flex flex-col justify-between border-l border-[#EAE3DC] h-full z-10"
      >
        <div>
          {/* Header */}
          <div className="p-6 border-b border-[#EAE3DC] flex items-center justify-between bg-white text-stone-900">
            <div className="flex items-center gap-2">
              <Heart className="w-4.5 h-4.5 text-[#B76E79] fill-[#B76E79]" />
              <h2 className="text-base font-serif font-black tracking-wide">Your Wishlist</h2>
              <span className="text-[10px] font-mono font-bold bg-[#FAF6F2] text-[#B76E79] px-2 py-0.5 rounded-full">
                {wishlist.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-stone-50 text-stone-400 hover:text-stone-900 transition-colors cursor-pointer outline-none"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4.5 scrollbar-none">
          {wishlist.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 select-none">
              <Heart className="w-12 h-12 text-stone-300 stroke-1 mb-3.5" />
              <p className="text-xs font-bold text-stone-800 uppercase tracking-widest">Wishlist is empty</p>
              <p className="text-xs text-stone-400 mt-2 max-w-xs leading-relaxed font-sans">
                Bookmark beautiful cosmetics, serums, and scents to save them. Add them to your bag when you are ready.
              </p>
              <button
                onClick={onClose}
                className="mt-6 text-xs font-bold uppercase tracking-widest text-[#B76E79] hover:text-stone-900 transition-colors underline cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            wishlist.map((product, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={product.id}
                className="flex gap-4 p-3.5 bg-white rounded-2xl border border-[#EAE3DC] hover:shadow-xs transition-all group"
              >
                {/* Product thumbnail */}
                <div className="w-16 h-20 rounded-xl overflow-hidden shrink-0 bg-[#FAF6F2]">
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                </div>

                {/* Info & Actions */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="text-xs font-semibold text-stone-900 truncate">
                        {product.name}
                      </h4>
                      <button
                        onClick={() => onToggleWishlist(product)}
                        title="Remove from wishlist"
                        className="text-stone-400 hover:text-[#B76E79] p-0.5 rounded-md hover:bg-stone-50 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-stone-400 truncate mt-1">{product.tagline}</p>
                  </div>

                  <div className="flex items-center justify-between gap-1 mt-3">
                    <span className="text-xs font-bold text-stone-900 font-mono">
                      {formatPrice(product.price)}
                    </span>
                    <button
                      onClick={() => handleMoveToCart(product)}
                      className="text-[9px] font-bold uppercase tracking-widest text-stone-900 hover:text-white flex items-center gap-1.5 bg-stone-100 hover:bg-[#B76E79] border border-stone-200 hover:border-[#B76E79] px-3 py-2 rounded-full transition-all cursor-pointer leading-none"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>Move To Bag</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Footer */}
        {wishlist.length > 0 && (
          <div className="p-6 border-t border-[#EAE3DC] bg-white">
            <button
              onClick={onClose}
              className="w-full text-center py-3 text-xs font-bold uppercase tracking-widest text-stone-700 hover:text-stone-900 hover:bg-stone-50 border border-[#EAE3DC] rounded-full transition-colors cursor-pointer outline-none"
            >
              Continue Shopping
            </button>
          </div>
        )}

      </motion.div>
    </div>
  );
}

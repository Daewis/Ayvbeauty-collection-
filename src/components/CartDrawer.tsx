import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { CartItem } from '../types';
import { motion } from 'motion/react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, variant: string | undefined, delta: number) => void;
  onRemoveFromCart: (productId: string, variant: string | undefined) => void;
  onCheckoutClick: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveFromCart,
  onCheckoutClick,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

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

  const getSubtotal = () => {
    return cart.reduce((total, item) => total + (getItemPrice(item) * item.quantity), 0);
  };

  const subtotal = getSubtotal();
  const shippingThreshold = 75000; 
  const shippingCost = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 4500;
  const total = subtotal + shippingCost;

  const progressPercent = Math.min((subtotal / shippingThreshold) * 100, 100);

  return (
    <div id="cart-drawer" className="fixed inset-y-0 right-0 z-50 flex max-w-full pl-10">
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
              <ShoppingBag className="w-4.5 h-4.5 text-stone-850" />
              <h2 className="text-base font-serif font-black tracking-wide">Shopping Bag</h2>
              <span className="text-[10px] font-mono font-bold bg-stone-100 text-[#B76E79] px-2 py-0.5 rounded-full">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-stone-50 text-stone-400 hover:text-stone-900 transition-colors cursor-pointer outline-none"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dynamic Shipping Goal & Progress Bar */}
          {cart.length > 0 && (
            <div className="bg-rose-50/55 border-b border-rose-100 px-6 py-4.5">
              {subtotal >= shippingThreshold ? (
                <p className="text-[11px] font-semibold text-rose-800 flex items-center gap-1 leading-snug">
                  🎉 Congratulations! You qualify for <strong>FREE DISPATCH</strong>.
                </p>
              ) : (
                <div>
                  <p className="text-[11px] text-stone-600 leading-normal">
                    Add another{' '}
                    <strong className="font-mono text-[#B76E79]">
                      {formatPrice(shippingThreshold - subtotal)}
                    </strong>{' '}
                    to activate <strong className="text-stone-900">Free Luxury Delivery</strong>!
                  </p>
                  <div className="mt-2.5 w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-[#B76E79] h-full rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable list & content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4.5 scrollbar-none">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 select-none">
              <ShoppingBag className="w-12 h-12 text-stone-300 stroke-1 mb-3.5" />
              <p className="text-xs font-bold text-stone-800 uppercase tracking-widest">Your bag is empty</p>
              <p className="text-xs text-stone-400 mt-2 max-w-xs leading-relaxed font-sans">
                Explore our catalog of curated apparel, statement shoes, signature fragrances, and luxury beauty essentials. Your daily look is waiting!
              </p>
              <button
                onClick={onClose}
                className="mt-6 text-xs font-bold uppercase tracking-widest text-[#B76E79] hover:text-stone-900 transition-colors underline cursor-pointer"
              >
                Start Browsing
              </button>
            </div>
          ) : (
            cart.map((item, idx) => {
              const itemPrice = getItemPrice(item);
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={`${item.product.id}-${item.selectedVariant || 'default'}-${idx}`}
                  className="flex gap-4 p-3.5 bg-white rounded-2xl border border-[#EAE3DC] hover:shadow-xs transition-all"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-20 rounded-xl overflow-hidden shrink-0 bg-[#FAF6F2]">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>

                  {/* Info and quantity adjustment */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="text-xs font-semibold text-stone-900 truncate">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => onRemoveFromCart(item.product.id, item.selectedVariant)}
                          title="Remove item"
                          className="text-stone-400 hover:text-rose-600 p-0.5 rounded-md hover:bg-stone-50 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[8px] font-mono tracking-wider text-stone-500 uppercase bg-stone-100 px-1.5 py-0.5 rounded-sm">
                          {item.product.category}
                        </span>
                        {item.selectedVariant && (
                          <span className="text-[10px] text-[#B76E79] font-mono font-medium truncate max-w-[120px]">
                            • {item.selectedVariant}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1 mt-2.5">
                      <div className="flex items-center border border-stone-200 rounded-full bg-stone-50 px-1">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.selectedVariant, -1)}
                          disabled={item.quantity <= 1}
                          className="p-1 rounded-full text-stone-500 hover:text-stone-900 disabled:opacity-35 disabled:hover:text-stone-500 transition-colors outline-none cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-mono font-bold text-stone-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.selectedVariant, 1)}
                          className="p-1 rounded-full text-stone-500 hover:text-stone-900 transition-colors outline-none cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-bold text-stone-950 font-mono">
                        {formatPrice(itemPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Footer Invoice Calculations & Checkout button */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#EAE3DC] bg-white">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-stone-500">
                <span>Subtotal</span>
                <span className="font-mono font-medium text-stone-900">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-500">
                <span>Gourmet Delivery</span>
                <span className="font-mono font-medium text-stone-900">
                  {shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-[#EAE3DC]">
                <span className="text-xs font-bold text-stone-900 uppercase tracking-widest">Total Due</span>
                <span className="text-lg font-bold text-stone-950 font-mono">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={onCheckoutClick}
              className="mt-6 w-full bg-stone-950 hover:bg-stone-850 text-white py-3.5 rounded-full font-sans text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 group outline-none glow-btn cursor-pointer"
            >
              <span>Secure Checkout</span>
              <ArrowRight className="w-4 h-4 text-stone-300 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

      </motion.div>
    </div>
  );
}

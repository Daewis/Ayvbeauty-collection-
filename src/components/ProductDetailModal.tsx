import React, { useState } from 'react';
import { X, Star, Check, ChevronLeft, ChevronRight, ShoppingCart, Sparkles, MessageSquare, Send, Instagram, Video } from 'lucide-react';
import { Product } from '../types';
import { SOCIAL_PLATFORMS } from '../data/products';
import { motion } from 'motion/react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant?: string) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  if (!product) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants ? product.variants.options[0] : ''
  );
  const [successMessage, setSuccessMessage] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  const formatPrice = (price: number) => {
    let finalPrice = price;
    if (selectedVariant && selectedVariant.includes('+')) {
      const match = selectedVariant.replace(/,/g, '').match(/\+\s*₦\s*(\d+)/);
      if (match) {
        finalPrice += parseFloat(match[1]);
      }
    }

    return `₦${finalPrice.toLocaleString()}`;
  };

  const handleSocialInquiry = (platformId: string) => {
    const inquiryMessage = `Hello AY Beauty, I would like to inquire about the "${product.name}" (${formatPrice(product.price)}). Is this item available?`;
    const encodedText = encodeURIComponent(inquiryMessage);
    const platform = SOCIAL_PLATFORMS.find((p) => p.id === platformId);
    if (!platform) return;

    if (platformId === 'whatsapp') {
      const cell = platform.username.replace(/[+\s-]/g, '');
      const url = `https://api.whatsapp.com/send?phone=${cell}&text=${encodedText}`;
      window.open(url, '_blank');
    } else if (platformId === 'telegram') {
      const url = `https://t.me/${platform.username}?text=${encodedText}`;
      window.open(url, '_blank');
    } else if (platformId === 'instagram') {
      navigator.clipboard.writeText(inquiryMessage);
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 3000);
      const url = `https://instagram.com/${platform.username}`;
      window.open(url, '_blank');
    } else if (platformId === 'tiktok') {
      navigator.clipboard.writeText(inquiryMessage);
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 3000);
      const url = `https://www.tiktok.com/@${platform.username}`;
      window.open(url, '_blank');
    }
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  const handleAddToCart = () => {
    onAddToCart(product, selectedVariant || undefined);
    setSuccessMessage(true);
    setTimeout(() => {
      setSuccessMessage(false);
    }, 2500);
  };

  return (
    <div id="product-detail-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Heavy Backdrop Blur for Mystery Focus */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-stone-950/65 backdrop-blur-md transition-opacity"
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="relative w-full max-w-4xl bg-[#FAF9F6] rounded-3xl overflow-hidden shadow-2xl border border-[#EAE3DC] grid grid-cols-1 md:grid-cols-12 max-h-[90vh] md:max-h-[680px] z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 p-2.5 bg-white/90 hover:bg-stone-950 hover:text-white rounded-full transition-all shadow-md active:scale-95 cursor-pointer outline-none"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Column: Multiphoto Stage */}
        <div className="md:col-span-6 bg-[#FAF6F2] flex flex-col justify-between p-6 select-none relative border-r border-[#EAE3DC]/50">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-xs bg-white border border-[#EAE3DC]/40">
            <motion.img
              key={activeImageIndex}
              initial={{ opacity: 0.8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.3 }}
              src={product.images[activeImageIndex]}
              alt={`${product.name} view ${activeImageIndex + 1}`}
              className="w-full h-full object-cover"
            />

            {/* Navigation arrows (only if more than 1 image) */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/95 hover:bg-white rounded-full shadow-md text-stone-850 hover:scale-105 active:scale-95 transition-all outline-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/95 hover:bg-white rounded-full shadow-md text-stone-850 hover:scale-105 active:scale-95 transition-all outline-none"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Indicator Deck */}
          {product.images.length > 1 && (
            <div className="flex gap-2.5 mt-5 justify-center">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImageIndex === idx ? 'border-[#B76E79] scale-105 shadow-xs' : 'border-[#EAE3DC] hover:border-stone-400'
                  }`}
                >
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Spec sheet list */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[85vh] md:max-h-[680px]">
          <div>
            {/* Product Badges */}
            <div className="flex gap-2 items-center">
              <span className="text-[9px] font-mono font-bold tracking-widest text-[#B76E79] uppercase bg-rose-50 border border-rose-100 px-3 py-1 rounded-full inline-block">
                {product.category}
              </span>
              {product.isBestSeller && (
                <span className="text-[9px] font-mono font-bold tracking-widest text-[#FAF6F2] bg-stone-900 px-3 py-1 rounded-full">
                  BEST SELLER
                </span>
              )}
            </div>

            {/* Title & Price Tagline */}
            <h2 className="mt-3.5 text-2xl sm:text-3xl font-serif font-bold text-stone-950 leading-tight">
              {product.name}
            </h2>
            <p className="text-xs font-semibold text-[#B76E79]/90 mt-1 select-none font-sans">
              {product.tagline}
            </p>

            <div className="flex items-center gap-2 mt-4 select-none">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(product.rating) ? 'fill-current' : 'text-stone-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-stone-800 font-mono">{product.rating}</span>
              <span className="text-[11px] text-stone-400">({product.reviewsCount} verified reviews)</span>
            </div>

            {/* Precise Price formatting */}
            <div className="mt-4.5 text-2xl font-bold text-stone-950 font-mono">
              {formatPrice(product.price)}
            </div>

            {/* Description */}
            <p className="mt-4.5 text-[12px] text-stone-600 leading-relaxed font-sans font-light">
              {product.description}
            </p>

            {/* Social Inquiry Options */}
            <div className="mt-4.5 bg-[#FAF6F2] border border-[#EAE3DC] rounded-2xl p-4 text-left shadow-xs">
              <div className="flex justify-between items-center mb-1 select-none">
                <span className="text-[9px] font-mono font-bold tracking-widest text-[#B76E79] uppercase">
                  Direct Boutique Inquiry
                </span>
                {copiedNotification && (
                  <span className="text-[9px] font-mono text-emerald-600 font-bold animate-pulse">
                    Message Copied! ✨
                  </span>
                )}
              </div>
              <p className="text-[10px] text-stone-500 font-light mb-3 leading-relaxed">
                Need color advice, custom routine routines, or batch details? Send an instant auto-inquiry about this item:
              </p>
              <div className="grid grid-cols-2 gap-2 pb-0.5">
                {SOCIAL_PLATFORMS.map((platform) => {
                  let IconComponent = MessageSquare;
                  if (platform.id === 'telegram') IconComponent = Send;
                  if (platform.id === 'instagram') IconComponent = Instagram;
                  if (platform.id === 'tiktok') IconComponent = Video;

                  return (
                    <button
                      key={platform.id}
                      onClick={() => handleSocialInquiry(platform.id)}
                      title={`Inquire about ${product.name} on ${platform.name}`}
                      className="flex items-center gap-2.5 p-2 bg-white rounded-xl border border-[#EAE3DC] hover:border-stone-400 transition-all cursor-pointer group hover:bg-[#FAF9F6]"
                    >
                      <div className="p-1.5 rounded-lg bg-stone-100 text-stone-700 group-hover:bg-stone-950 group-hover:text-white transition-all scale-100 group-hover:scale-105">
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-black text-stone-900 leading-none group-hover:text-[#B76E79] transition-colors">{platform.name}</p>
                        <p className="text-[8px] text-stone-400 font-mono tracking-widest uppercase mt-0.5 truncate">
                          @{platform.username}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Product Benefits Checkpoints */}
            <div className="mt-6 space-y-2.5">
              <h4 className="text-[11px] font-bold text-stone-900 tracking-wider uppercase flex items-center gap-1.5 select-none">
                <Sparkles className="w-3.5 h-3.5 text-[#B76E79] animate-pulse" />
                Reasons You will Love It
              </h4>
              <div className="grid grid-cols-1 gap-2 pt-1">
                {product.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <div className="p-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0 mt-0.5">
                      <Check className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-xs text-stone-600 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Variant Selector */}
            {product.variants && (
              <div className="mt-6.5">
                <label className="block text-[10px] font-bold text-stone-900 uppercase tracking-widest mb-2.5">
                  Select {product.variants.type}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.options.map((option) => (
                    <button
                      key={option}
                      onClick={() => setSelectedVariant(option)}
                      className={`px-3 py-2 rounded-xl text-xs font-mono font-medium border transition-all cursor-pointer ${
                        selectedVariant === option
                          ? 'bg-stone-950 text-white border-stone-950 shadow-xs'
                          : 'bg-white text-stone-700 border-[#EAE3DC] hover:border-stone-400'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Actions */}
          <div className="mt-8 pt-5 border-t border-[#EAE3DC]">
            {successMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-3.5 p-2 bg-emerald-50 text-emerald-800 text-center border border-emerald-150 text-xs font-semibold rounded-lg"
              >
                Added to Cart beautifully! ✨
              </motion.div>
            )}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-stone-950 hover:bg-stone-850 active:bg-stone-900 text-stone-100 py-3.5 px-6 rounded-full font-sans text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all outline-none glow-btn cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-stone-200" />
                <span>Add To Bag</span>
              </button>
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}

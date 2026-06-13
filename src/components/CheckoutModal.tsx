import React, { useState, useMemo, useEffect } from 'react';
import { X, Copy, Check, MessageSquare, Send, Instagram, Info, ClipboardCheck, Video } from 'lucide-react';
import { CartItem, SocialConfig, CustomerDetails } from '../types';
import { SOCIAL_PLATFORMS } from '../data/products';
import { motion } from 'motion/react';
import { dbService } from '../lib/supabaseClient';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
}: CheckoutModalProps) {
  if (!isOpen) return null;

  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    notes: '',
  });

  useEffect(() => {
    try {
      const activeSession = localStorage.getItem('ay_current_session');
      if (activeSession) {
        const parsed = JSON.parse(activeSession);
        if (parsed?.email) {
          const profileKey = `ay_profile_${parsed.email.toLowerCase()}`;
          const savedProfile = localStorage.getItem(profileKey);
          if (savedProfile) {
            const profile = JSON.parse(savedProfile);
            setCustomer({
              fullName: profile.fullName || '',
              phone: profile.phone || '',
              address: profile.address || '',
              city: profile.city || '',
              notes: '',
            });
          }
        }
      }
    } catch (e) {
      console.warn('Error reading session data in CheckoutModal:', e);
    }
  }, [isOpen]);

  const [activePlatform, setActivePlatform] = useState<string>('whatsapp');
  const [copiedInvoice, setCopiedInvoice] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);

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

  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => total + (getItemPrice(item) * item.quantity), 0);
  }, [cart]);

  const shippingThreshold = 75000;
  const shippingCost = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 4500;
  const total = subtotal + shippingCost;

  // Compile a highly premium, formatted invoice text for social messaging
  const compiledInvoiceText = useMemo(() => {
    const header = `🌸 *AY BEAUTY COLLECTION - ORDER INVOICE* 🌸\n`;
    const datetime = `📅 Date: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}\n`;
    
    let customerSection = `\n👤 *CUSTOMER INFO*\n`;
    customerSection += `• Name: ${customer.fullName || 'Not Provided'}\n`;
    customerSection += `• Phone: ${customer.phone || 'Not Provided'}\n`;
    customerSection += `• Location: ${customer.city || 'Not Provided'}\n`;
    customerSection += `• Address: ${customer.address || 'Not Provided'}\n`;
    if (customer.notes?.trim()) {
      customerSection += `• Customer Notes: "${customer.notes}"\n`;
    }

    let itemsSection = `\n📦 *BAG DETAILS*\n`;
    cart.forEach((item, index) => {
      const variantText = item.selectedVariant ? ` (${item.selectedVariant})` : '';
      const itemPrice = getItemPrice(item);
      itemsSection += `${index + 1}. ${item.product.name}${variantText}\n`;
      itemsSection += `   ${item.quantity}x @ ${formatPrice(itemPrice)} = *${formatPrice(itemPrice * item.quantity)}*\n`;
    });

    let pricesSection = `\n💰 *ORDER SUMMARY*\n`;
    pricesSection += `• Subtotal: ${formatPrice(subtotal)}\n`;
    pricesSection += `• Delivery Fee: ${shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}\n`;
    pricesSection += `• *TOTAL DUE: ${formatPrice(total)}*\n`;

    const footer = `\n✨ _Thank you for choosing luxury & elegance. Send this invoice to execute the order instantly._`;

    return `${header}${datetime}${customerSection}${itemsSection}${pricesSection}${footer}`;
  }, [customer, cart, subtotal, shippingCost, total]);

  const handleCopyInvoice = () => {
    navigator.clipboard.writeText(compiledInvoiceText);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2000);
  };

  const getPlatformIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageSquare': return <MessageSquare className="w-5 h-5 text-emerald-100" />;
      case 'Send': return <Send className="w-5 h-5 text-sky-100" />;
      case 'Instagram': return <Instagram className="w-5 h-5 text-pink-100" />;
      case 'Video': return <Video className="w-5 h-5 text-zinc-100" />;
      default: return <Info className="w-5 h-5 text-stone-100" />;
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];
    if (!customer.fullName.trim()) errors.push('Your FULL NAME is required.');
    if (!customer.phone.trim()) errors.push('A valid PHONE NUMBER is required for delivery.');
    if (!customer.address.trim()) errors.push('Your DELIVERING ADDRESS is required.');
    if (!customer.city.trim()) errors.push('Your CITY is required.');

    if (errors.length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors([]);

    // Capture dynamic order metrics in the Backoffice Analytics logs asynchronously
    dbService.registerStorefrontOrder(total).catch(e => console.warn('Sync issues logging order:', e));

    const platformConfig = SOCIAL_PLATFORMS.find((p) => p.id === activePlatform);
    if (!platformConfig) return;

    const encodedText = encodeURIComponent(compiledInvoiceText);

    if (activePlatform === 'whatsapp') {
      const cell = platformConfig.username.replace(/[+\s-]/g, '');
      const url = `https://api.whatsapp.com/send?phone=${cell}&text=${encodedText}`;
      window.open(url, '_blank');
    } else if (activePlatform === 'telegram') {
      const url = `https://t.me/${platformConfig.username}?text=${encodedText}`;
      window.open(url, '_blank');
    } else if (activePlatform === 'instagram') {
      navigator.clipboard.writeText(compiledInvoiceText);
      setCopiedInvoice(true);
      const url = `https://instagram.com/${platformConfig.username}`;
      window.open(url, '_blank');
      setTimeout(() => setCopiedInvoice(false), 3000);
    } else if (activePlatform === 'tiktok') {
      navigator.clipboard.writeText(compiledInvoiceText);
      setCopiedInvoice(true);
      const url = `https://www.tiktok.com/@${platformConfig.username}`;
      window.open(url, '_blank');
      setTimeout(() => setCopiedInvoice(false), 3000);
    }
  };

  return (
    <div id="checkout-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Heavy Backdrop Blur */}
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
        className="w-full max-w-4xl bg-[#FAF9F6] rounded-3xl overflow-hidden shadow-2xl border border-[#EAE3DC] grid grid-cols-1 lg:grid-cols-12 max-h-[90vh] z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Side: Information Form and Platform Selection */}
        <form 
          onSubmit={handleCheckoutSubmit}
          className="lg:col-span-7 p-6 sm:p-8 overflow-y-auto max-h-[90vh] scrollbar-none"
        >
          <div className="flex justify-between items-center pb-4 border-b border-[#EAE3DC]">
            <div>
              <h2 className="text-lg font-serif font-black tracking-wide text-stone-900">Your Checkout Profile</h2>
              <p className="text-[11px] text-stone-400">Provide shipping details for social reservation and custom routing</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-stone-200/50 text-stone-400 hover:text-stone-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formErrors.length > 0 && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium mt-4 space-y-1 animate-fade-in">
              {formErrors.map((err, i) => <p key={i}>• {err}</p>)}
            </div>
          )}

          {/* Delivery Fields Group */}
          <div className="mt-5 space-y-3.5 text-left">
            <div>
              <label className="block text-[10px] font-bold tracking-widest text-stone-600 uppercase mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Janette Doe"
                value={customer.fullName}
                onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                className="w-full text-xs bg-white border border-[#EAE3DC] rounded-xl px-3.5 py-3 focus:ring-1 focus:ring-stone-400 focus:border-stone-400 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-stone-600 uppercase mb-1">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+234 80 1234 5678"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="w-full text-xs bg-white border border-[#EAE3DC] rounded-xl px-3.5 py-3 focus:ring-1 focus:ring-stone-400 focus:border-stone-400 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest text-stone-600 uppercase mb-1">
                  City / State <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Lagos, Nigeria"
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  className="w-full text-xs bg-white border border-[#EAE3DC] rounded-xl px-3.5 py-3 focus:ring-1 focus:ring-stone-400 focus:border-stone-400 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest text-stone-600 uppercase mb-1">
                Delivery Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Flat 4B, Elegant Manor Estate"
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                className="w-full text-xs bg-white border border-[#EAE3DC] rounded-xl px-3.5 py-3 focus:ring-1 focus:ring-stone-400 focus:border-stone-400 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest text-stone-600 uppercase mb-1">
                Special Delivery Notes (Optional)
              </label>
              <textarea
                placeholder="Is it a gift? Do you have shade requests? (Leave details here)"
                value={customer.notes}
                onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                rows={2}
                className="w-full text-xs bg-white border border-[#EAE3DC] rounded-xl px-3.5 py-3 focus:ring-1 focus:ring-stone-400 focus:border-stone-400 outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* Social Platform Selection Grid */}
          <div className="mt-6 text-left">
            <h3 className="text-[10px] font-bold tracking-widest text-stone-600 uppercase mb-3">
              Select Social Ordering Medium
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {SOCIAL_PLATFORMS.map((platform) => {
                const isActive = activePlatform === platform.id;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => setActivePlatform(platform.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                      isActive
                        ? 'border-[#B76E79] bg-rose-50/50 shadow-xs'
                        : 'border-[#EAE3DC] bg-white hover:border-stone-400'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${
                      isActive ? 'bg-stone-900 text-[#B76E79]' : 'bg-stone-100 text-stone-600'
                    }`}>
                      {getPlatformIcon(platform.icon)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900 leading-none">{platform.name}</p>
                      <p className="text-[8px] text-stone-400 tracking-widest font-mono mt-0.5 uppercase">
                        @{platform.username}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Action Block */}
          <div className="mt-8 pt-4 border-t border-[#EAE3DC]">
            <button
              type="submit"
              className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                SOCIAL_PLATFORMS.find((p) => p.id === activePlatform)?.colorClass || 'bg-stone-950 text-white'
              }`}
            >
              <span>Place Order via {SOCIAL_PLATFORMS.find((p) => p.id === activePlatform)?.name}</span>
            </button>
          </div>
        </form>

        {/* Right Side: Interactive Invoice Preview */}
        <div className="lg:col-span-5 bg-stone-950 text-stone-200 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[90vh]">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-stone-800">
              <span className="text-[10px] font-mono font-bold tracking-wider text-[#B76E79] uppercase">
                Invoice Preview
              </span>
              <button
                type="button"
                onClick={handleCopyInvoice}
                title="Copy structured invoice text"
                className="text-stone-300 hover:text-white flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-stone-900 border border-stone-800 px-3 py-1.5 rounded-full cursor-pointer transition-all"
              >
                {copiedInvoice ? <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedInvoice ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Custom styled receipts */}
            <div className="mt-5 bg-[#141211] rounded-2xl border border-stone-900 p-4 font-mono text-[11px] text-[#EAE3DC] leading-relaxed overflow-x-auto select-all max-h-[46vh] whitespace-pre-wrap">
              {compiledInvoiceText}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-900">
            <div className="flex gap-3 items-start bg-stone-900/40 p-3.5 rounded-2xl border border-stone-900">
              <Info className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5 animate-pulse" />
              <div className="text-[11px] text-stone-400 text-left">
                <p className="font-bold text-stone-200 uppercase tracking-wider text-[10px]">
                  {SOCIAL_PLATFORMS.find((p) => p.id === activePlatform)?.name} Dispatch Advice:
                </p>
                <p className="mt-1 leading-normal">
                  {SOCIAL_PLATFORMS.find((p) => p.id === activePlatform)?.instructions}
                </p>
              </div>
            </div>
          </div>
        </div>

      </motion.div>
    </div>
  );
}

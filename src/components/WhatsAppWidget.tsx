import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, Shield, Clock, MapPin, Check } from 'lucide-react';

export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const phoneNumber = '+2348030001122'; // AY's official business WhatsApp number
  const prefilledText = encodeURIComponent(
    "Hi AY! I'm visiting your luxury boutique website and would love some stylized advice on your latest collection."
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${prefilledText}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-76 bg-white rounded-3xl border border-[#EAE3DC] shadow-2xl overflow-hidden text-left"
          >
            {/* Header with Luxury Brand Background */}
            <div className="p-4 bg-gradient-to-tr from-stone-950 to-stone-850 text-white relative">
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-3 right-3 p-1 rounded-full hover:bg-white/10 text-stone-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Close Whatsapp Chatbox"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              
              <span className="text-[7.5px] font-mono uppercase tracking-widest text-[#B76E79] font-black block">Lagos Concierge</span>
              <h4 className="font-serif text-[14px] font-bold mt-1 flex items-center gap-1.5">
                AY Beauty Support
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </h4>
              <p className="text-[10px] text-stone-300 mt-0.5 leading-normal font-light">
                Ask about sizes, custom courier rates, or trace packages instantly.
              </p>
            </div>

            {/* Quick trust values checklist */}
            <div className="p-4 space-y-3.5 text-xs text-stone-700 bg-[#FAF9F6]">
              {/* Delivery info */}
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-[11px] text-stone-900 leading-none">Ojo Studio Address</h5>
                  <p className="text-[10px] text-stone-400 mt-0.5">27 Oladipo Freeman St, Lagos, Nigeria.</p>
                </div>
              </div>

              {/* Operating hours */}
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-[11px] text-stone-900 leading-none">Operating Hours</h5>
                  <p className="text-[10px] text-stone-400 mt-0.5">Open Daily | 08:00 – 22:00 (WAT)</p>
                </div>
              </div>

              {/* Direct Link button */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setIsOpen(false)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-[10px] font-black uppercase tracking-widest rounded-full flex items-center justify-center gap-2 transition-transform duration-300 hover:shadow-md cursor-pointer text-center block"
              >
                <MessageSquare className="w-3.5 h-3.5 fill-current" />
                <span>Message on WhatsApp</span>
              </a>

              <p className="text-[8.5px] font-mono text-center text-stone-400 leading-normal block select-none">
                🔒 Protected client-to-merchant WhatsApp channels. Fast delivery.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Pulse toggle icon button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer relative group"
        aria-label="Toggle WhatsApp Chatbot"
      >
        {/* Pulsing visual halo concentric rings */}
        <span className="absolute inset-0 rounded-full bg-emerald-600/35 animate-ping opacity-60 pointer-events-none group-hover:opacity-100 transition-opacity" />
        
        {isOpen ? (
          <X className="w-6 h-6 z-10" />
        ) : (
          <MessageSquare className="w-6 h-6 fill-current text-white z-10" />
        )}

        {/* Small badge text overlay on hover */}
        <span className="absolute right-full mr-3.5 top-1/2 -translate-y-1/2 bg-stone-950 text-[#FAF6F2] font-mono text-[8px] tracking-widest uppercase font-black px-2.5 py-1 rounded-sm shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          WhatsApp Consult 💬
        </span>
      </button>
    </div>
  );
}

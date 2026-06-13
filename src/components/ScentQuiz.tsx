import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, RotateCcw, Heart, Droplet, Star, ShoppingBag, Check } from 'lucide-react';
import { Product } from '../types';

interface ScentQuizProps {
  products: Product[];
  onAddToCart: (product: Product, variant?: string) => void;
  onQuickView: (product: Product) => void;
}

interface Question {
  id: number;
  text: string;
  options: {
    label: string;
    value: string;
    description: string;
  }[];
}

const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "What is your main power setting today?",
    options: [
      { label: "Boardroom Boss", value: "power", description: "Sharp, ambitious, making big decisions." },
      { label: "Sunny Weekend Brunch", value: "breezy", description: "Relaxed, chic, sipping cocktails and laughing." },
      { label: "Intimate Dinner Date", value: "sensual", description: "Mysterious, warm, unforgettable eye contact." },
      { label: "High Society Gala", value: "glamour", description: "Bold, head-turning, walking in supreme confidence." }
    ]
  },
  {
    id: 2,
    text: "What scent notes speak to your inner soul?",
    options: [
      { label: "Smoked Amber & Toasted Vanilla", value: "amber", description: "Deeply warm, honeyed, rich and magnetic." },
      { label: "Fresh Night Jasmine & Citrus Berries", value: "fresh", description: "Sunkissed, sparkling, botanical energy." },
      { label: "Sandalwood, Spices & Cedarwood", value: "woody", description: "Earthy luxury, dry heat, and deep wisdom." },
      { label: "Velvety Dark Rose & Fruity Pomegranate", value: "rose", description: "Ultra-romantic, high-pigment, intoxicating luxury." }
    ]
  },
  {
    id: 3,
    text: "Select your statement styling armor:",
    options: [
      { label: "A Sharp Tailored Suit / Black Leather", value: "sharp", description: "Impeccable lines that command respect instantly." },
      { label: "Breezy Silk Halter Dress & Gold Rings", value: "silk", description: "Sensual flow that catches every light." },
      { label: "Stiletto Heels & a Bold Red Velvet Lip", value: "velvet", description: "Daring classics that never compromise." },
      { label: "Relaxed Cashmere Knitwear & Chic Slides", value: "cozy", description: "Effortless high-end comfort done right." }
    ]
  }
];

export default function ScentQuiz({ products, onAddToCart, onQuickView }: ScentQuizProps) {
  const [currentStep, setCurrentStep] = useState<number>(0); // 0 = intro, 1-3 = questions, 4 = result
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [matchedProduct, setMatchedProduct] = useState<Product | null>(null);
  const [quizAddedToCart, setQuizAddedToCart] = useState<boolean>(false);

  const handleStart = () => {
    setCurrentStep(1);
    setAnswers({});
    setMatchedProduct(null);
    setQuizAddedToCart(false);
  };

  const handleSelectOption = (value: string) => {
    const nextAnswers = { ...answers, [currentStep]: value };
    setAnswers(nextAnswers);

    if (currentStep < QUIZ_QUESTIONS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate Match Outcome!
      calculateMatch(nextAnswers);
    }
  };

  const calculateMatch = (finalAnswers: Record<number, string>) => {
    // Find fragrances in database first, fallback to general products if none
    const fragrances = products.filter(p => p.category === 'fragrance');
    const apparel = products.filter(p => p.category === 'apparel');
    const beauty = products.filter(p => p.category === 'beauty');

    // Deterministic match algorithm
    const q1 = finalAnswers[1];
    const q2 = finalAnswers[2];
    const q3 = finalAnswers[3];

    let matched: Product | null = null;

    if (q2 === 'amber' || q1 === 'sensual') {
      // Match with L'Ambre Elixir (p5)
      matched = fragrances.find(p => p.id === 'p5') || fragrances[0] || products[0];
    } else if (q2 === 'woody' || q1 === 'power') {
      // Match with Nocturnal Bloom Velvet Cologne (p6)
      matched = fragrances.find(p => p.id === 'p6') || fragrances[1] || fragrances[0] || products[0];
    } else if (q2 === 'fresh' || q2 === 'rose') {
      // Choose Velvet Lipstick or Dress for a beautiful finish
      matched = beauty.find(p => p.id === 'p7') || apparel.find(p => p.id === 'p2') || products[0];
    } else {
      // Fallback
      matched = fragrances[0] || products[0];
    }

    setMatchedProduct(matched);
    setCurrentStep(4);
  };

  const handleQuickAdd = () => {
    if (matchedProduct) {
      const defaultVariant = matchedProduct.variants ? matchedProduct.variants.options[0] : undefined;
      onAddToCart(matchedProduct, defaultVariant);
      setQuizAddedToCart(true);
      setTimeout(() => setQuizAddedToCart(false), 3000);
    }
  };

  return (
    <div id="scent-matcher-quiz" className="bg-[#FCFCFB] border border-[#EAE3DC] rounded-3xl p-6 sm:p-10 max-w-4xl mx-auto shadow-sm relative overflow-hidden text-left mb-16 select-none">
      {/* Golden/peach background decorative glow and mist circles */}
      <div className="absolute top-[-20%] right-[-20%] w-72 h-72 rounded-full filter blur-[80px] bg-amber-100/40 pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-20%] w-72 h-72 rounded-full filter blur-[80px] bg-rose-100/50 pointer-events-none" />

      <AnimatePresence mode="wait">
        {/* Intro view */}
        {currentStep === 0 && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex flex-col md:flex-row items-center gap-8 relative z-10"
          >
            <div className="w-full md:w-1/2 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-[9px] font-mono tracking-widest uppercase font-bold text-[#B76E79]">
                <Sparkles className="w-3 h-3 text-[#B76E79] animate-spin" />
                <span>Interact Scent Finder</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                Discover Your Signature Scent Match
              </h3>
              <p className="text-xs text-stone-550 leading-relaxed font-light">
                Fragrance is the most intimate, invisible signature of identity. Take our quick 3-question lifestyle evaluator to reveal the AY Beauty Collections formulation that accents your energy level, your taste notes, and your power outfit today.
              </p>
              <p className="text-[11px] font-mono font-bold text-[#B76E79] italic">
                “The ultimate finishing touch to your daily look”
              </p>
              <button
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-stone-950 hover:bg-stone-800 text-white font-sans text-[10px] font-black uppercase tracking-widest rounded-full transition-all duration-300 hover:shadow-md cursor-pointer mt-2"
              >
                <span>Find My Match</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-300" />
              </button>
            </div>

            <div className="w-full md:w-1/2 relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-md border-4 border-white transform rotate-1">
                <img
                  src="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80"
                  alt="Aesthetic fragrances array"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Question views */}
        {currentStep >= 1 && currentStep <= 3 && (
          <motion.div
            key={`question-${currentStep}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10 space-y-6"
          >
            {/* Step status bar */}
            <div className="flex justify-between items-center pb-4 border-b border-stone-100 select-none">
              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase">
                SCENT PROFILE ANALYSIS
              </span>
              <span className="text-[10px] font-mono font-black text-[#B76E79]">
                STEP {currentStep} OF 3
              </span>
            </div>

            {/* Question Text */}
            <h4 className="font-serif text-lg sm:text-xl font-bold text-stone-900 leading-snug">
              {QUIZ_QUESTIONS[currentStep - 1].text}
            </h4>

            {/* Options grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {QUIZ_QUESTIONS[currentStep - 1].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(option.value)}
                  className="p-5 border border-stone-200/85 hover:border-[#B76E79] hover:bg-rose-50/10 rounded-2xl text-left transition-all hover:shadow-xs active:scale-98 cursor-pointer group flex flex-col justify-between"
                >
                  <span className="font-sans text-xs font-black text-stone-900 group-hover:text-[#B76E79]">
                    {option.label}
                  </span>
                  <span className="text-[10.5px] text-stone-500 mt-1 leading-normal font-light">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>

            {/* Back button */}
            <div className="pt-2 select-none">
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className="text-[10px] font-mono text-stone-400 font-bold hover:text-stone-900 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-stone-400" />
                <span>Go Back</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Outcome View */}
        {currentStep === 4 && matchedProduct && (
          <motion.div
            key="outcome"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="relative z-10 flex flex-col md:flex-row items-stretch gap-8"
          >
            {/* Column 1: Match Intro description */}
            <div className="w-full md:w-1/2 flex flex-col justify-between space-y-5">
              <div className="space-y-3.5">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#B76E79]/10 border border-[#B76E79]/30 text-[9px] font-mono tracking-widest uppercase font-black text-[#B76E79] animate-pulse">
                  ✨ METICULOUS MATCH REVEALED ✨
                </span>
                <h3 className="font-serif text-3xl font-black text-stone-950 leading-tight">
                  Meet Your Mirror.
                </h3>
                <p className="text-xs text-stone-550 leading-relaxed font-light">
                  Based on your daily power indicators and fragrance preferences, our master blender recommends pairing your daily wardrobe armor with the premium sensory character of:
                </p>

                {/* Styled Highlight Match Box */}
                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl text-left space-y-1">
                  <h4 className="font-serif text-base font-extrabold text-[#B76E79]">{matchedProduct.name}</h4>
                  <p className="text-xs italic text-stone-600 font-light font-sans mt-0.5">“{matchedProduct.tagline}”</p>
                  <div className="flex items-center gap-1.5 mt-2 text-stone-500 text-xs">
                    <div className="flex text-amber-500">
                      <Star className="w-3 h-3 fill-amber-500" />
                    </div>
                    <span>{matchedProduct.rating} Score</span>
                    <span className="text-[10px] text-stone-400">| Category: {matchedProduct.category.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3.5 pt-1 border-t border-stone-100 select-none">
                <button
                  onClick={handleQuickAdd}
                  className={`px-5 py-3 rounded-full font-sans text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:shadow-md cursor-pointer transition-all ${
                    quizAddedToCart 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-stone-950 hover:bg-stone-850 text-white'
                  }`}
                >
                  {quizAddedToCart ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>Added to Bag!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5 text-rose-300" />
                      <span>Add to Shopping Bag</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => onQuickView(matchedProduct)}
                  className="px-5 py-3 border border-stone-200 hover:border-stone-900 text-stone-800 hover:text-stone-950 rounded-full font-sans text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-colors"
                >
                  Product Details
                </button>

                <button
                  onClick={handleStart}
                  className="w-full text-center text-[9.5px] text-stone-400 hover:text-stone-700 font-mono tracking-wider font-bold pt-1.5 cursor-pointer block"
                >
                  Restart Quiz Analysis ↺
                </button>
              </div>
            </div>

            {/* Column 2: Product image with gradient glowing frame */}
            <div className="w-full md:w-1/2 relative bg-stone-50/50 border border-stone-200/60 p-4 rounded-3xl flex items-center justify-center">
              {/* Pulsing fragrance scent trail glow ring */}
              <div className="absolute w-[220px] h-[220px] rounded-full bg-[#B76E79]/8 blur-2xl animate-pulse pointer-events-none" />

              <div className="relative z-10 w-full max-w-[240px] aspect-[4/5] rounded-2xl overflow-hidden shadow-lg border border-[#EAE3DC] bg-white transform rotate-[-1deg]">
                <img
                  src={matchedProduct.images[0]}
                  alt={matchedProduct.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 text-left select-none">
                  <span className="text-[7.5px] font-mono tracking-widest uppercase font-black text-[#B76E79] block mb-0.5">Boutique Curated Item</span>
                  <p className="font-serif text-sm font-semibold text-white truncate">{matchedProduct.name}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

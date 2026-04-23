import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, ShieldCheck, Globe } from 'lucide-react';

export function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="relative py-20 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full opacity-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-400 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8"
        >
          <Sparkles className="w-3 h-3" />
          The future of freelance is here
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl md:text-7xl font-black tracking-tighter text-slate-900 mb-6 leading-none"
        >
          Work with the <br />
          <span className="text-indigo-600 italic">world's best</span> talent.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-slate-500 mb-10 leading-relaxed font-medium"
        >
          Access millions of skilled freelancers and secure projects from around the globe. 
          Bid, chat, and get paid securely with FreeFlow (GigSpace).
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button
            onClick={onStart}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-3xl text-lg font-bold shadow-xl shadow-indigo-100 hover:scale-105 active:scale-95 transition-all group"
          >
            Start Hiring
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={onStart}
            className="flex items-center justify-center gap-2 bg-white text-slate-900 border-2 border-slate-200 px-8 py-4 rounded-3xl text-lg font-bold hover:border-indigo-500 transition-all shadow-sm"
          >
            Find Work
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 pt-16 border-t border-gray-100"
        >
          <div className="flex flex-col items-center">
            <Globe className="w-8 h-8 text-orange-500 mb-4" />
            <h3 className="font-semibold text-gray-900">Global Reach</h3>
            <p className="text-sm text-gray-500 mt-2">Millions of jobs and freelancers worldwide</p>
          </div>
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-8 h-8 text-orange-500 mb-4" />
            <h3 className="font-semibold text-gray-900">Secure Payments</h3>
            <p className="text-sm text-gray-500 mt-2">Milestone system protects client and talent</p>
          </div>
          <div className="flex flex-col items-center">
            <Sparkles className="w-8 h-8 text-orange-500 mb-4" />
            <h3 className="font-semibold text-gray-900">Real-time Bidding</h3>
            <p className="text-sm text-gray-500 mt-2">Get the best price for your project instantly</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

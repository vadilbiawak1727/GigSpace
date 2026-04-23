import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Trophy, DollarSign, FileText, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function PostContest({ onComplete }: { onComplete: () => void }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    prize: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'contests'), {
        clientId: user.uid,
        title: formData.title,
        description: formData.description,
        prize: parseFloat(formData.prize),
        status: 'open',
        createdAt: serverTimestamp()
      });
      onComplete();
    } catch (error) {
      handleFirestoreError(error, 'create', '/contests');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-[40px] shadow-2xl border-2 border-slate-100"
      >
        <div className="flex items-center gap-4 mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tighter text-slate-900 italic uppercase">Launch a Contest</h2>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Get creative entries from global talent</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contest Title</label>
            <div className="relative">
              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
              <input
                required
                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-indigo-500 font-bold text-lg"
                placeholder="e.g. Logo Design for Tech Startup"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Requirements & Description</label>
            <textarea
              required
              rows={5}
              className="w-full bg-slate-50 border-none rounded-[32px] py-6 px-6 focus:ring-2 focus:ring-indigo-500 font-medium resize-none text-slate-600"
              placeholder="Describe what you need. Be specific about the deliverables..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Prize Amount (USD)</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
              <input
                required
                type="number"
                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-indigo-500 font-black text-2xl"
                placeholder="500"
                value={formData.prize}
                onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
              />
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-indigo-600 text-white py-6 rounded-3xl font-black text-xl hover:bg-black transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 group"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                Launch Contest
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

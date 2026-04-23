import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { X, Send, DollarSign, List, Layers, Tag as TagIcon } from 'lucide-react';
import { motion } from 'motion/react';

export function PostJob({ onComplete }: { onComplete: () => void }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    budget: '',
    skills: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const jobData = {
        clientId: user.uid,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        budget: Number(formData.budget),
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
        status: 'open',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'jobs'), jobData);
      onComplete();
    } catch (error) {
      handleFirestoreError(error, 'create', '/jobs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-[40px] shadow-2xl border-2 border-slate-100">
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">Post a new <span className="text-indigo-600 italic">Project</span></h2>
        <button onClick={onComplete} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-6 h-6 text-slate-400" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4" /> Project Title
          </label>
          <input
            required
            type="text"
            placeholder="e.g. Build an E-commerce Mobile App"
            className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-800"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <List className="w-4 h-4" /> Category
            </label>
            <input
              required
              type="text"
              placeholder="e.g. Development"
              className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-800"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Budget (USD)
            </label>
            <input
              required
              type="number"
              placeholder="5000"
              className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-800 font-mono"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <TagIcon className="w-4 h-4" /> Skills Required (comma separated)
          </label>
          <input
            type="text"
            placeholder="React, Firebase, Tailwind"
            className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-800"
            value={formData.skills}
            onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            Description
          </label>
          <textarea
            required
            rows={5}
            placeholder="Tell us about your project requirements..."
            className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-800 resize-none"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-6 h-6 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <>
              Post Project
              <Send className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

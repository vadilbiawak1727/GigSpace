import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { updateDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { Briefcase, Star, Settings, CheckCircle, Mail, Tag } from 'lucide-react';
import { MyProposals } from './MyProposals';
import { motion, AnimatePresence } from 'motion/react';

export function ProfileView({ onSelectJob }: { onSelectJob?: (id: string) => void }) {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'proposals'>('overview');
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    bio: profile?.bio || '',
    skills: profile?.skills?.join(', ') || '',
    role: profile?.role || 'client'
  });

  const handleUpdate = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: formData.displayName,
        bio: formData.bio,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
        role: formData.role
      });
      setEditing(false);
    } catch (error) {
      handleFirestoreError(error, 'update', `/users/${user.uid}`);
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="relative h-48 bg-indigo-700 rounded-[40px] overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        <div className="absolute top-0 right-0 p-8">
           <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest text-white border border-white/20">
              Verified Marketplace Member
           </div>
        </div>
        <div className="absolute -bottom-12 left-10 p-2 bg-white rounded-3xl shadow-xl">
           <img src={profile.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'} alt="avatar" className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-sm" />
        </div>
      </div>

      <div className="pt-2 flex justify-between items-start px-12">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-2 italic uppercase">
            {profile.displayName || 'Unnamed User'}
            <CheckCircle className="w-6 h-6 text-indigo-500" />
          </h1>
          <div className="flex items-center gap-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
             <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {profile.email}</span>
             <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {profile.role}</span>
          </div>
        </div>
        <button 
          onClick={() => setEditing(!editing)}
          className="bg-indigo-600 text-white shadow-lg shadow-indigo-100 px-6 py-3 rounded-2xl font-black transition-all text-xs uppercase tracking-widest flex items-center gap-2 hover:scale-105 active:scale-95"
        >
          <Settings className="w-4 h-4" /> {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="flex border-b border-slate-100 gap-8 px-4">
         <button 
           onClick={() => setActiveTab('overview')}
           className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${
             activeTab === 'overview' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
           }`}
         >
           Overview
           {activeTab === 'overview' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full" />}
         </button>
         <button 
           onClick={() => setActiveTab('proposals')}
           className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${
             activeTab === 'proposals' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
           }`}
         >
           My Proposals
           {activeTab === 'proposals' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full" />}
         </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' ? (
          <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {editing ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-10 rounded-[40px] border-2 border-slate-100 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Display Name</label>
              <input 
                className="w-full bg-slate-50 border-none rounded-xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 font-bold" 
                value={formData.displayName} 
                onChange={(e) => setFormData({...formData, displayName: e.target.value})} 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">I want to...</label>
              <select 
                className="w-full bg-slate-50 border-none rounded-xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 font-black" 
                value={formData.role} 
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="client">Hire Talent (Client)</option>
                <option value="freelancer">Earn Money (Freelancer)</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bio</label>
            <textarea 
              rows={4} 
              className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 resize-none font-medium" 
              value={formData.bio} 
              onChange={(e) => setFormData({...formData, bio: e.target.value})} 
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Skills (comma separated)</label>
            <input 
              className="w-full bg-slate-50 border-none rounded-xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 font-bold" 
              placeholder="React, Design, Python..."
              value={formData.skills} 
              onChange={(e) => setFormData({...formData, skills: e.target.value})} 
            />
          </div>
          <button 
            onClick={handleUpdate}
            className="w-full bg-black text-white py-5 rounded-2xl font-black text-lg hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-100 uppercase tracking-widest"
          >
            Save Changes
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
             <div className="bg-white p-10 rounded-[40px] border-2 border-slate-100 shadow-sm relative overflow-hidden group">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Professional Bio</h3>
                <p className="text-slate-600 leading-relaxed font-bold text-lg">{profile.bio || "No bio added yet. Tell people about yourself!"}</p>
                <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-slate-50 rounded-full group-hover:scale-150 transition-transform"></div>
             </div>

             <div className="bg-white p-10 rounded-[40px] border-2 border-slate-100 shadow-sm">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                   <Tag className="w-5 h-5 text-indigo-500" />
                   Skillset
                </h3>
                <div className="flex flex-wrap gap-2">
                   {profile.skills?.map((skill: string) => (
                      <span key={skill} className="px-5 py-2 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black border border-indigo-100 uppercase tracking-tight hover:bg-indigo-600 hover:text-white transition-all cursor-default">
                         {skill}
                      </span>
                   ))}
                   {(!profile.skills || profile.skills.length === 0) && <p className="text-slate-400 italic font-medium">No skills listed.</p>}
                </div>
             </div>
          </div>

          <div className="space-y-8">
             <div className="bg-white p-8 rounded-[40px] border-2 border-slate-100 shadow-sm text-center relative overflow-hidden">
                <Star className="w-10 h-10 text-rose-500 mx-auto mb-4 relative z-10" />
                <div className="text-5xl font-black text-slate-900 font-mono relative z-10 tracking-tighter">{profile.rating || '5.0'}</div>
                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1 relative z-10">Trust Score</div>
                <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between px-4 relative z-10">
                   <div>
                      <div className="font-black text-slate-900">{profile.reviewCount || 0}</div>
                      <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Reviews</div>
                   </div>
                   <div>
                      <div className="font-black text-slate-900">100%</div>
                      <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Success</div>
                   </div>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-5 bg-rose-500 w-full h-full rounded-full scale-150 translate-x-1/2 -translate-y-1/2"></div>
             </div>

             <div className="bg-indigo-900 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                  <h4 className="text-xs font-black uppercase tracking-widest text-indigo-300 mb-2">Freelancer Tier</h4>
                  <p className="text-xl font-black italic tracking-tighter mb-6">Top 1% Elite Global Talent</p>
                  <div className="h-2.5 bg-indigo-950 rounded-full overflow-hidden mb-4">
                     <div className="h-full bg-emerald-400 w-3/4 shadow-[0_0_10px_rgba(52,211,153,0.3)]" />
                  </div>
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-indigo-400">
                     <span>Elite Gold</span>
                     <span>Master Pro</span>
                  </div>
                </div>
                <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-indigo-800 rounded-full opacity-40"></div>
             </div>
          </div>
        </div>
      )}
      </motion.div>
    ) : (
      <motion.div key="proposals" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
         <MyProposals onSelectJob={onSelectJob} />
      </motion.div>
    )}
  </AnimatePresence>
</div>
  );
}

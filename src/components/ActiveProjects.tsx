import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Layout, Clock, DollarSign, ArrowRight, CheckCircle, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDate } from '../lib/utils';

export function ActiveProjects({ onSelectJob, onOpenChat }: { onSelectJob: (id: string) => void, onOpenChat: () => void }) {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const field = profile?.role === 'freelancer' ? 'freelancerId' : 'clientId';
    const q = query(
      collection(db, 'jobs'),
      where(field, '==', user.uid),
      where('status', '==', 'in-progress'),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, profile]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[1, 2].map(i => (
          <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-[40px]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-indigo-900 p-8 rounded-[40px] text-white overflow-hidden relative shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-3xl font-black tracking-tighter italic mb-2 uppercase">Your Active Projects</h2>
          <p className="text-indigo-300 font-medium">Manage your ongoing collaborations and milestones.</p>
        </div>
        <Layout className="w-20 h-20 text-indigo-700 absolute -right-4 -bottom-4 rotate-12 opacity-50" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <AnimatePresence>
          {projects.map((project) => (
            <motion.div
              layout
              key={project.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-8 rounded-[40px] border-2 border-slate-100 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                 <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest">In Progress</span>
                 </div>
                 <div className="text-xl font-black text-slate-900 flex items-center font-mono">
                    <DollarSign className="w-5 h-5 text-indigo-500" />
                    {project.budget}
                 </div>
              </div>

              <h3 className="text-xl font-black text-slate-800 mb-2 truncate group-hover:text-indigo-600 transition-colors">
                {project.title}
              </h3>
              
              <div className="flex items-center gap-6 mb-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div className="flex items-center gap-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  Started {formatDate(project.updatedAt)}
                </div>
                <div className="flex items-center gap-1.5 cursor-pointer hover:text-indigo-600" onClick={onOpenChat}>
                   <MessageSquare className="w-3.5 h-3.5" />
                   Open Chat
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <button 
                   onClick={() => onSelectJob(project.id)}
                   className="w-full bg-slate-100 text-slate-600 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                 >
                    Details <ArrowRight className="w-3 h-3" />
                 </button>
                 <button 
                   className="w-full bg-indigo-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
                 >
                    <CheckCircle className="w-3 h-3" /> Mark Done
                 </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {projects.length === 0 && (
        <div className="text-center py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
          <p className="text-slate-400 font-black uppercase tracking-widest">No active projects right now. Start bidding!</p>
        </div>
      )}
    </div>
  );
}

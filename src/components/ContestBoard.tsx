import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Trophy, DollarSign, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDate } from '../lib/utils';

export function ContestBoard({ onSelectContest }: { onSelectContest: (id: string) => void }) {
  const [contests, setContests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'contests'),
      where('status', '==', 'open'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setContests(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-[40px]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-indigo-600 p-8 rounded-[40px] text-white overflow-hidden relative shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-3xl font-black tracking-tighter italic mb-2">CREATIVE CONTESTS</h2>
          <p className="text-indigo-100 font-medium">Showcase your skills and win guaranteed prizes.</p>
        </div>
        <Trophy className="w-20 h-20 text-indigo-400 absolute -right-4 -bottom-4 rotate-12 opacity-50" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {contests.map((contest) => (
            <motion.div
              layout
              key={contest.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ y: -5 }}
              onClick={() => onSelectContest(contest.id)}
              className="bg-white p-8 rounded-[40px] border-2 border-transparent hover:border-indigo-400 shadow-sm hover:shadow-xl transition-all cursor-pointer relative group overflow-hidden"
            >
              <div className="flex justify-between items-start mb-6">
                 <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-indigo-600" />
                 </div>
                 <div className="text-2xl font-black text-slate-900 flex items-center">
                    <DollarSign className="w-5 h-5 text-emerald-500" />
                    {contest.prize}
                 </div>
              </div>

              <h3 className="text-xl font-black text-slate-800 group-hover:text-indigo-600 transition-colors mb-3 line-clamp-1">
                {contest.title}
              </h3>
              
              <p className="text-sm text-slate-500 line-clamp-2 mb-6 font-medium leading-relaxed italic">
                {contest.description}
              </p>

              <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <Clock className="w-3 h-3" />
                  {formatDate(contest.createdAt)}
                </div>
                <div className="text-indigo-600 text-xs font-black uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                  Enter Now &rarr;
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {contests.length === 0 && (
        <div className="text-center py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
          <p className="text-slate-400 font-black uppercase tracking-widest">No active contests right now.</p>
        </div>
      )}
    </div>
  );
}

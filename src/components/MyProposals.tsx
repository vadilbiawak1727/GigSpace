import React, { useEffect, useState } from 'react';
import { collectionGroup, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Briefcase, Clock, CheckCircle, XCircle, DollarSign, Calendar } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function MyProposals({ onSelectJob }: { onSelectJob?: (id: string) => void }) {
  const { user } = useAuth();
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collectionGroup(db, 'bids'),
      where('freelancerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const proposalsData = await Promise.all(
        snapshot.docs.map(async (bidDoc) => {
          const bid = bidDoc.data();
          const jobSnap = await getDoc(doc(db, 'jobs', bid.jobId));
          const job = jobSnap.exists() ? jobSnap.data() : null;
          
          let status = 'pending';
          if (job) {
            if (job.freelancerId === user.uid) {
              status = 'accepted';
            } else if (job.freelancerId) {
              status = 'rejected';
            }
          }

          return {
            id: bidDoc.id,
            ...bid,
            job,
            status
          };
        })
      );

      // Sort by date manually since collectionGroup might need composite index for order
      setProposals(proposalsData.sort((a, b) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto py-4">
        {[1, 2].map(i => (
          <div key={i} className="min-w-[300px] h-48 bg-slate-100 rounded-3xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (proposals.length === 0) {
    return (
      <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[40px] p-12 text-center">
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No active proposals yet.</p>
        <p className="text-slate-500 mt-2 text-sm">Start bidding on jobs to see them here!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {proposals.map((prop) => (
            <motion.div
              key={prop.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white p-8 rounded-[40px] border-2 border-slate-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 ${
                  prop.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                  prop.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {prop.status === 'accepted' && <CheckCircle className="w-3 h-3" />}
                  {prop.status === 'rejected' && <XCircle className="w-3 h-3" />}
                  {prop.status === 'pending' && <Clock className="w-3 h-3" />}
                  {prop.status}
                </div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-widest italic">
                  {formatDate(prop.createdAt)}
                </div>
              </div>

              <h4 className="text-lg font-black text-slate-800 tracking-tight mb-2 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                {prop.job?.title || 'Unknown Job'}
              </h4>

              <div className="flex gap-4 mb-6">
                <div className="flex items-center gap-1.5 text-slate-500 font-bold">
                  <DollarSign className="w-4 h-4 text-indigo-500" />
                  <span className="text-sm font-black text-slate-900">${prop.amount}</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-50">Bid</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 font-bold">
                  <Calendar className="w-4 h-4 text-rose-500" />
                  <span className="text-sm font-black text-slate-900">{prop.days}d</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-50">Est</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl relative">
                <p className="text-xs text-slate-500 font-medium italic line-clamp-2 leading-relaxed">
                   "{prop.message}"
                </p>
                <div className="absolute right-4 bottom-2 opacity-10">
                   <Briefcase className="w-8 h-8" />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between items-center">
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Category: <span className="text-slate-900">{prop.job?.category || 'General'}</span>
                 </span>
                 <div 
                   onClick={() => onSelectJob && prop.jobId && onSelectJob(prop.jobId)}
                   className="text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:underline cursor-pointer"
                 >
                    View Job &rarr;
                 </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

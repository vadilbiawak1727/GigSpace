import React, { useEffect, useState } from 'react';
import { doc, collection, onSnapshot, addDoc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Trophy, ArrowLeft, Send, CheckCircle, User as UserIcon, ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDate } from '../lib/utils';

export function ContestDetails({ contestId, onBack }: { contestId: string, onBack: () => void }) {
  const { user, profile } = useAuth();
  const [contest, setContest] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [entryForm, setEntryForm] = useState({ title: '', description: '', fileUrl: '' });

  useEffect(() => {
    const contestRef = doc(db, 'contests', contestId);
    const unsubscribeContest = onSnapshot(contestRef, (doc) => {
      setContest({ id: doc.id, ...doc.data() });
    });

    const entriesRef = collection(db, 'contests', contestId, 'entries');
    const q = query(entriesRef, orderBy('createdAt', 'desc'));
    const unsubscribeEntries = onSnapshot(q, (snapshot) => {
      setEntries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubscribeContest();
      unsubscribeEntries();
    };
  }, [contestId]);

  const submitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contests', contestId, 'entries'), {
        contestId,
        freelancerId: user.uid,
        title: entryForm.title,
        description: entryForm.description,
        fileUrl: entryForm.fileUrl,
        createdAt: serverTimestamp()
      });
      setEntryForm({ title: '', description: '', fileUrl: '' });
    } catch (error) {
      handleFirestoreError(error, 'create', `/contests/${contestId}/entries`);
    } finally {
      setSubmitting(false);
    }
  };

  const pickWinner = async (entryId: string, freelancerId: string) => {
    if (!window.confirm("Are you sure you want to award the prize to this entry?")) return;
    try {
      await updateDoc(doc(db, 'contests', contestId), {
        winnerId: freelancerId,
        status: 'closed',
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, 'update', `/contests/${contestId}`);
    }
  };

  if (loading || !contest) return null;

  const isOwner = user?.uid === contest.clientId;
  const isFreelancer = profile?.role === 'freelancer';
  const hasSubmitted = entries.some(e => e.freelancerId === user?.uid);

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors font-black uppercase tracking-widest text-[10px]">
        <ArrowLeft className="w-4 h-4" /> Back to contests
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[40px] border-2 border-slate-100 shadow-sm relative overflow-hidden">
             <div className="flex justify-between items-start mb-8 relative z-10">
                <div>
                   <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2 italic uppercase">{contest.title}</h2>
                   <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <span className="flex items-center gap-1"><Trophy className="w-3 h-3 text-indigo-500" /> Contest</span>
                      <span>• {formatDate(contest.createdAt)}</span>
                      <span className={`px-2 py-0.5 rounded-full ${contest.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                         {contest.status}
                      </span>
                   </div>
                </div>
                <div className="text-4xl font-black text-indigo-600 font-mono italic">
                   ${contest.prize}
                </div>
             </div>
             
             <div className="prose prose-slate max-w-none relative z-10">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Requirements</h3>
                <p className="text-lg text-slate-600 leading-relaxed font-bold italic">{contest.description}</p>
             </div>
             <div className="absolute top-0 right-0 p-8 opacity-5">
                <Trophy className="w-32 h-32 rotate-12" />
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black text-slate-900 italic uppercase">Submissions ({entries.length})</h3>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence>
                   {entries.map((entry) => (
                      <motion.div 
                        key={entry.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`bg-white p-6 rounded-[32px] border-2 transition-all relative overflow-hidden group ${
                           contest.winnerId === entry.freelancerId ? 'border-emerald-500 shadow-emerald-100 shadow-xl' : 'border-slate-100 hover:border-indigo-400'
                        }`}
                      >
                         {contest.winnerId === entry.freelancerId && (
                            <div className="absolute top-0 right-0 bg-emerald-500 text-white p-2 rounded-bl-2xl">
                               <CheckCircle className="w-4 h-4" />
                            </div>
                         )}
                         <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-black text-[10px] text-slate-500">
                               <UserIcon className="w-4 h-4" />
                            </div>
                            <div>
                               <p className="text-xs font-black text-slate-800">Freelancer #{entry.freelancerId.slice(0,4)}</p>
                               <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{formatDate(entry.createdAt)}</p>
                            </div>
                         </div>
                         {entry.fileUrl && (
                            <div className="aspect-video bg-slate-100 rounded-2xl mb-4 overflow-hidden border border-slate-50">
                               <img src={entry.fileUrl} alt="Submission" className="w-full h-full object-cover" />
                            </div>
                         )}
                         <h4 className="text-md font-black text-slate-900 mb-2 line-clamp-1">{entry.title}</h4>
                         <p className="text-xs text-slate-500 font-medium italic mb-6 line-clamp-2 leading-relaxed">{entry.description}</p>

                         {isOwner && contest.status === 'open' && (
                            <button 
                              onClick={() => pickWinner(entry.id, entry.freelancerId)}
                              className="w-full py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-indigo-100"
                            >
                               Award Prize
                            </button>
                         )}
                      </motion.div>
                   ))}
                </AnimatePresence>
             </div>
             {entries.length === 0 && <div className="text-center py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
               <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Be the first to enter!</p>
             </div>}
          </div>
        </div>

        <div className="space-y-8">
           {isFreelancer && contest.status === 'open' && !hasSubmitted && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white p-10 rounded-[40px] shadow-2xl border-2 border-indigo-100">
                 <h3 className="text-xl font-black text-slate-900 mb-6 italic uppercase flex items-center gap-2">
                    <Send className="w-5 h-5 text-indigo-500" /> Submit Entry
                 </h3>
                 <form onSubmit={submitEntry} className="space-y-6">
                    <div className="space-y-1">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Entry Title</label>
                       <input 
                         required
                         className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 font-bold text-sm" 
                         value={entryForm.title} 
                         onChange={(e) => setEntryForm({...entryForm, title: e.target.value})} 
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Description / Tagline</label>
                       <textarea 
                         required
                         rows={3}
                         className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 font-medium text-xs resize-none" 
                         value={entryForm.description} 
                         onChange={(e) => setEntryForm({...entryForm, description: e.target.value})} 
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Preview Image URL (Optional)</label>
                       <div className="relative">
                          <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                          <input 
                            className="w-full bg-slate-50 border-none rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500 font-medium text-xs" 
                            placeholder="https://images.unsplash.com/..."
                            value={entryForm.fileUrl} 
                            onChange={(e) => setEntryForm({...entryForm, fileUrl: e.target.value})} 
                          />
                       </div>
                    </div>
                    <button 
                      disabled={submitting}
                      className="w-full bg-indigo-600 text-white py-4 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2"
                    >
                       {submitting ? 'Submitting...' : 'Send Entry'}
                    </button>
                 </form>
              </motion.div>
           )}

           {hasSubmitted && (
              <div className="bg-emerald-50 p-8 rounded-[40px] border-2 border-emerald-100 text-center">
                 <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-4" />
                 <h4 className="text-emerald-900 font-black italic">You've entered!</h4>
                 <p className="text-emerald-600 text-xs mt-2 font-medium">Wait for the client to select the finalist.</p>
              </div>
           )}

           <div className="bg-indigo-900 p-8 rounded-[40px] text-white overflow-hidden relative">
              <div className="relative z-10">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-300 mb-2">Contest Status</h4>
                 <div className="text-2xl font-black italic tracking-tighter mb-4">
                    {contest.status === 'open' ? 'Actively Receiving Entries' : 'Contest Completed'}
                 </div>
                 {contest.winnerId && (
                    <div className="flex items-center gap-2 text-emerald-400 font-black uppercase tracking-widest text-[10px]">
                       <Star className="w-3 h-3 fill-emerald-400" /> Winner Awarded
                    </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function Star({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  );
}

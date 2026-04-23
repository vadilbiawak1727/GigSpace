import React, { useEffect, useState } from 'react';
import { doc, collection, query, orderBy, onSnapshot, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { ArrowLeft, DollarSign, Calendar, CheckCircle, User } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion } from 'motion/react';

export function JobDetails({ jobId, onBack }: { jobId: string, onBack: () => void }) {
  const { user, profile } = useAuth();
  const [job, setJob] = useState<any>(null);
  const [bids, setBids] = useState<any[]>([]);
  const [bidAmount, setBidAmount] = useState('');
  const [bidDays, setBidDays] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const jobRef = doc(db, 'jobs', jobId);
    const unsubscribeJob = onSnapshot(jobRef, (doc) => {
      setJob({ id: doc.id, ...doc.data() });
      setLoading(false);
    });

    const bidsQuery = query(collection(db, 'jobs', jobId, 'bids'), orderBy('createdAt', 'desc'));
    const unsubscribeBids = onSnapshot(bidsQuery, (snapshot) => {
      setBids(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeJob();
      unsubscribeBids();
    };
  }, [jobId]);

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || profile?.role !== 'freelancer') return;

    setSubmitting(true);
    try {
      const bidData = {
        jobId,
        freelancerId: user.uid,
        amount: Number(bidAmount),
        days: Number(bidDays),
        message: bidMessage,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'jobs', jobId, 'bids'), bidData);
      setBidAmount('');
      setBidDays('');
      setBidMessage('');
    } catch (error) {
      handleFirestoreError(error, 'create', `/jobs/${jobId}/bids`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHire = async (bid: any) => {
    if (!user || user.uid !== job.clientId) return;
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        freelancerId: bid.freelancerId,
        status: 'in-progress',
        updatedAt: serverTimestamp()
      });
      // Create chat if it doesn't exist (simplified: always create a new entry point)
      await addDoc(collection(db, 'chats'), {
        participants: [job.clientId, bid.freelancerId],
        jobId: jobId,
        jobTitle: job.title,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, 'update', `/jobs/${jobId}`);
    }
  };

  const handleComplete = async () => {
    if (!user || user.uid !== job.clientId) return;
    if (!window.confirm("Mark this project as completed?")) return;
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        status: 'completed',
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, 'update', `/jobs/${jobId}`);
    }
  };

  if (loading) return (
     <div className="flex items-center justify-center p-20">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
     </div>
  );

  const isClient = user?.uid === job.clientId;
  const isFreelancer = profile?.role === 'freelancer';
  const alreadyBidded = bids.some(b => b.freelancerId === user?.uid);
  const isHired = job.status !== 'open' && job.freelancerId;

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="lg:col-span-2 space-y-10">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors font-black uppercase tracking-widest text-[10px]">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-12 rounded-[48px] border-2 border-slate-50 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full">
                  {job.category}
                </span>
                <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full ${
                  job.status === 'open' ? 'bg-emerald-50 text-emerald-600' : 
                  job.status === 'in-progress' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-600'
                }`}>
                  {job.status}
                </span>
              </div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tighter leading-[0.9] italic uppercase">{job.title}</h1>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-slate-900 flex items-center justify-end font-mono tracking-tighter">
                <DollarSign className="w-8 h-8 text-indigo-500" /> {job.budget.toLocaleString()}
              </div>
              <p className="text-[10px] text-slate-400 font-black mt-2 uppercase tracking-widest italic font-mono">Guaranteed Payment</p>
            </div>
          </div>

          <div className="prose prose-slate max-w-none relative z-10">
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-6">Project Parameters</h3>
            <p className="text-slate-600 leading-relaxed text-xl whitespace-pre-wrap font-bold italic">{job.description}</p>
          </div>

          <div className="mt-12 flex flex-wrap gap-3 relative z-10">
            {job.skills?.map((skill: string) => (
              <span key={skill} className="px-6 py-2.5 bg-slate-50 text-slate-600 text-xs font-black rounded-2xl border border-slate-100 uppercase tracking-tighter hover:bg-black hover:text-white transition-all cursor-default">
                #{skill}
              </span>
            ))}
          </div>
          
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] rotate-12">
             <Briefcase className="w-64 h-64" />
          </div>
        </motion.div>

        {job.status === 'open' && (
           <div className="space-y-6">
             <div className="flex justify-between items-center px-4">
               <h2 className="text-xl font-black text-slate-900 italic uppercase flex items-center gap-3">
                 Live Proposals 
                 <span className="text-[10px] font-black bg-indigo-100 px-3 py-1 rounded-full text-indigo-600 shadow-sm">{bids.length}</span>
               </h2>
             </div>
             
             <div className="space-y-4">
               {bids.map((bid) => (
                 <motion.div key={bid.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-white p-8 rounded-[40px] border-2 border-slate-50 hover:border-indigo-400 shadow-sm flex flex-col md:flex-row justify-between items-center gap-8 transition-all group">
                   <div className="flex gap-4 items-center flex-1">
                     <div className="w-14 h-14 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                        <User className="w-6 h-6" />
                     </div>
                     <div>
                       <div className="flex items-center gap-3">
                         <span className="font-black text-slate-800 text-lg uppercase italic tracking-tighter">Freelancer #{bid.id.slice(0, 4)}</span>
                         <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded-full">{formatDate(bid.createdAt)}</span>
                       </div>
                       <p className="text-sm text-slate-500 mt-2 font-medium italic line-clamp-2 leading-relaxed">{bid.message}</p>
                     </div>
                   </div>
                   
                   <div className="flex items-center gap-10 text-center shrink-0 border-l border-slate-50 pl-8">
                     <div>
                       <div className="text-xl font-black text-slate-900 font-mono italic">${bid.amount.toLocaleString()}</div>
                       <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Bid Amount</div>
                     </div>
                     <div>
                       <div className="text-xl font-black text-slate-900 font-mono italic">{bid.days}d</div>
                       <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Delivery</div>
                     </div>
                     {isClient && (
                       <button 
                         onClick={() => handleHire(bid)}
                         className="bg-indigo-600 text-white px-8 py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-black transition-all active:scale-95"
                       >
                         Award Job
                       </button>
                     )}
                   </div>
                 </motion.div>
               ))}
               {bids.length === 0 && (
                  <div className="text-center py-16 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
                     <p className="text-slate-400 font-black uppercase tracking-widest text-xs italic">Awaiting first proposal...</p>
                  </div>
               )}
             </div>
           </div>
        )}

        {isHired && (
           <div className="space-y-6">
              <h2 className="text-xl font-black text-slate-900 italic uppercase">Hired Expert</h2>
              <div className="bg-white p-8 rounded-[40px] border-4 border-indigo-600 shadow-xl flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600">
                       <User className="w-8 h-8" />
                    </div>
                    <div>
                       <p className="text-lg font-black text-slate-900 italic uppercase">Expert Freelancer Assigned</p>
                       <p className="text-xs text-indigo-500 font-bold uppercase tracking-widest">Project in detailed development phase</p>
                    </div>
                 </div>
                 {isClient && job.status === 'in-progress' && (
                    <button 
                       onClick={handleComplete}
                       className="bg-emerald-500 text-white px-8 py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-black transition-all"
                    >
                       Mark as Completed
                    </button>
                 )}
                 {job.status === 'completed' && (
                    <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-widest text-[10px]">
                       <CheckCircle className="w-5 h-5" /> Project Finished
                    </div>
                 )}
              </div>
           </div>
        )}
      </div>

      <div className="lg:col-span-1">
        <div className="sticky top-24 space-y-8">
          {isFreelancer && job.status === 'open' && !alreadyBidded && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-indigo-600 p-10 rounded-[48px] shadow-2xl relative overflow-hidden shadow-indigo-200">
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-white mb-8 italic tracking-tighter uppercase leading-[0.8]">Send your Proposal</h3>
                <form onSubmit={handlePlaceBid} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Bid Amount (USD)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300" />
                      <input required type="number" placeholder="500" className="w-full bg-white border-none rounded-2xl py-5 pl-12 pr-6 text-slate-900 focus:ring-4 focus:ring-white/20 font-mono font-black text-xl" value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Timeline (Days)</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300" />
                      <input required type="number" placeholder="10" className="w-full bg-white border-none rounded-2xl py-5 pl-12 pr-6 text-slate-900 focus:ring-4 focus:ring-white/20 font-mono font-black text-xl" value={bidDays} onChange={(e) => setBidDays(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Your approach</label>
                    <textarea rows={4} placeholder="Briefly explain your vision..." className="w-full bg-white border-none rounded-3xl py-5 px-6 text-slate-900 focus:ring-4 focus:ring-white/20 resize-none font-bold text-sm italic" value={bidMessage} onChange={(e) => setBidMessage(e.target.value)} />
                  </div>
                  <button disabled={submitting} type="submit" className="w-full bg-black text-white hover:bg-slate-900 py-6 rounded-[32px] font-black uppercase tracking-widest shadow-2xl transition-all flex justify-center items-center gap-3 active:scale-95 text-lg">
                    {submitting ? "Processing..." : "Submit Proposal"}
                  </button>
                </form>
              </div>
              <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500 rounded-full opacity-30"></div>
            </motion.div>
          )}

          {alreadyBidded && job.status === 'open' && (
            <div className="bg-white p-10 rounded-[48px] border-4 border-dashed border-indigo-200 text-center">
               <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-50">
                  <CheckCircle className="w-8 h-8" />
               </div>
               <h4 className="text-xl font-black text-slate-900 italic uppercase mb-2">Proposal on File</h4>
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Expect a response within 24 hours.</p>
            </div>
          )}

          <div className="bg-white p-10 rounded-[48px] border-2 border-slate-50 shadow-sm space-y-8 group hover:shadow-xl transition-all">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-300 italic">Integrity Shield Verified</h4>
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <User className="w-8 h-8" />
               </div>
               <div>
                  <div className="font-black text-slate-900 text-lg italic uppercase">Corporate Client</div>
                  <div className="flex items-center gap-2 text-emerald-500 font-bold uppercase text-[9px] tracking-widest">
                     <CheckCircle className="w-3 h-3 fill-emerald-500 stroke-white" /> Funds Secured in Escrow
                  </div>
               </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6 pt-8 border-t border-slate-50">
               <div>
                  <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Reputation</div>
                  <div className="text-xl font-black text-slate-900 italic">4.9/5.0</div>
               </div>
               <div>
                  <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Location</div>
                  <div className="text-xl font-black text-slate-900 italic">Global</div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Briefcase(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
      <rect width="20" height="14" x="2" y="6" rx="2"/>
    </svg>
  );
}

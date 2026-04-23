import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, DollarSign } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function JobBoard({ onSelectJob }: { onSelectJob: (id: string) => void }) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'budget' | 'relevance'>('date');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const jobsQuery = query(
      collection(db, 'jobs'),
      where('status', '==', 'open'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(jobsQuery, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobs(jobsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredJobs = jobs
    .filter(job => 
      (job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
       job.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       job.description?.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filter === 'all' || job.category === filter)
    )
    .sort((a, b) => {
      if (sortBy === 'budget') {
        return b.budget - a.budget;
      }
      if (sortBy === 'date') {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      }
      if (sortBy === 'relevance') {
        if (!searchTerm) {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
        }
        
        const score = (job: any) => {
          let s = 0;
          const term = searchTerm.toLowerCase();
          if (job.title.toLowerCase().includes(term)) s += 10;
          if (job.category?.toLowerCase().includes(term)) s += 5;
          if (job.description?.toLowerCase().includes(term)) s += 2;
          return s;
        };
        return score(b) - score(a);
      }
      return 0;
    });

  const categories = ['all', ...Array.from(new Set(jobs.map(j => j.category).filter(Boolean)))];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search jobs, skills, or categories..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-4 items-center w-full md:w-auto">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filter === cat 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-500'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          <div className="h-4 w-[1px] bg-slate-200 hidden md:block"></div>

          <div className="flex bg-slate-100 p-1 rounded-xl">
             {(['relevance', 'date', 'budget'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setSortBy(opt)}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    sortBy === opt ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                   {opt}
                </button>
             ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredJobs.map((job) => (
              <motion.div
                layout
                key={job.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -5 }}
                className="group bg-white p-6 rounded-[32px] border-2 border-transparent hover:border-indigo-400 shadow-sm hover:shadow-xl transition-all cursor-pointer relative overflow-hidden"
                onClick={() => onSelectJob(job.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-full">
                    {job.category || 'Freelance'}
                  </span>
                  <div className="flex items-center text-xl font-mono font-black text-slate-900">
                    <DollarSign className="w-5 h-5 text-indigo-500" />
                    {job.budget.toLocaleString()}
                  </div>
                </div>

                <h3 className="text-xl font-black text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-1 leading-tight">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-400 italic mt-1">
                  Posted {formatDate(job.createdAt)}
                </p>
                <p className="text-sm text-slate-600 mt-4 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {job.skills?.slice(0, 3).map((skill: string) => (
                    <span key={skill} className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded uppercase tracking-tighter">
                      {skill}
                    </span>
                  ))}
                  {job.skills?.length > 3 && (
                    <span className="text-[10px] text-slate-400 font-bold py-1">
                      +{job.skills.length - 3}
                    </span>
                  )}
                  <div className="ml-auto text-indigo-600 text-xs font-black uppercase hover:underline flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    View & Bid &rarr;
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && filteredJobs.length === 0 && (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <p className="text-gray-500">No jobs found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}

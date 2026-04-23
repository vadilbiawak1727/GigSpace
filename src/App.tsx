import React from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Hero } from './components/Hero';
import { JobBoard } from './components/JobBoard';
import { ProfileView } from './components/ProfileView';
import { PostJob } from './components/PostJob';
import { JobDetails } from './components/JobDetails';
import { ChatList } from './components/ChatList';
import { ContestBoard } from './components/ContestBoard';
import { ContestDetails } from './components/ContestDetails';
import { PostContest } from './components/PostContest';
import { ActiveProjects } from './components/ActiveProjects';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, PlusCircle, Trophy } from 'lucide-react';

type View = 'home' | 'profile' | 'post-job' | 'job-details' | 'chats' | 'contests' | 'active' | 'contest-details' | 'post-contest';

function AppContent() {
  const { user, loading, signIn } = useAuth();
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [selectedContestId, setSelectedContestId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const navigateToJob = (id: string) => {
    setSelectedJobId(id);
    setCurrentView('job-details');
  };

  const navigateToContest = (id: string) => {
    setSelectedContestId(id);
    setCurrentView('contest-details');
  };

  return (
    <div className="h-screen bg-slate-50 text-slate-900 font-sans flex overflow-hidden">
      {user && <Sidebar setView={setCurrentView} currentView={currentView} />}
      
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {user && (
          <header className="flex justify-between items-center p-8 bg-white/50 backdrop-blur-sm sticky top-0 z-40 border-b border-slate-100">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                {currentView === 'home' ? `Welcome back, ${user.displayName?.split(' ')[0]}!` : 
                 currentView.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
              </h1>
              <p className="text-slate-500 font-medium text-sm">
                {currentView === 'home' ? 'There are 1,420 new jobs matching your skills today.' : 'Manage your freelance flow efficiently.'}
              </p>
            </div>
            <div className="flex gap-4">
              <div className="relative hidden lg:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Search skills, jobs..." 
                  className="bg-white border-2 border-slate-200 rounded-2xl px-10 py-2.5 w-64 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <button 
                onClick={() => currentView === 'contests' ? setCurrentView('post-contest') : setCurrentView('post-job')}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl font-bold text-sm shadow-lg shadow-indigo-100 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                {currentView === 'contests' ? <Trophy className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
                {currentView === 'contests' ? 'Post a Contest' : 'Post a Project'}
              </button>
            </div>
          </header>
        )}

        <div className="flex-1 p-8">
          <AnimatePresence mode="wait">
            {!user && currentView === 'home' && (
              <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Hero onStart={signIn} />
              </motion.div>
            )}

            {user && (
              <>
                {currentView === 'home' && (
                  <motion.div
                    key="home"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <JobBoard onSelectJob={navigateToJob} />
                  </motion.div>
                )}

                {currentView === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                  >
                    <ProfileView onSelectJob={navigateToJob} />
                  </motion.div>
                )}

                {currentView === 'post-job' && (
                  <motion.div
                    key="post-job"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <PostJob onComplete={() => setCurrentView('home')} />
                  </motion.div>
                )}

                {currentView === 'job-details' && selectedJobId && (
                  <motion.div
                    key="job-details"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <JobDetails jobId={selectedJobId} onBack={() => setCurrentView('home')} />
                  </motion.div>
                )}

                {currentView === 'chats' && (
                  <motion.div
                    key="chats"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <ChatList />
                  </motion.div>
                )}

                {currentView === 'contests' && (
                  <motion.div
                    key="contests"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <ContestBoard onSelectContest={navigateToContest} />
                  </motion.div>
                )}

                {currentView === 'contest-details' && selectedContestId && (
                  <motion.div
                    key="contest-details"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <ContestDetails contestId={selectedContestId} onBack={() => setCurrentView('contests')} />
                  </motion.div>
                )}

                {currentView === 'post-contest' && (
                  <motion.div
                    key="post-contest"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <PostContest onComplete={() => setCurrentView('contests')} />
                  </motion.div>
                )}
                
                {currentView === 'active' && (
                  <motion.div
                    key="active"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <ActiveProjects 
                      onSelectJob={navigateToJob} 
                      onOpenChat={() => setCurrentView('chats')} 
                    />
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
        </div>

        <footer className="mt-auto py-8 border-t border-slate-100 px-8 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-white/50">
          <span>&copy; 2026 GigSpace. Built for the future of work.</span>
          <div className="flex gap-8">
            <a href="#" className="hover:text-indigo-600 transition-colors">Twitter</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">LinkedIn</a>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { Briefcase, MessageSquare, User as UserIcon, LogOut, Trophy, Layout } from 'lucide-react';

export function Sidebar({ setView, currentView }: { setView: (v: string) => void, currentView: string }) {
  const { user, profile, logout } = useAuth();

  const navItems = [
    { id: 'home', label: 'Job Marketplace', icon: Briefcase },
    ...(user ? [
      { id: 'chats', label: 'Messages', icon: MessageSquare, badge: 3 },
      { id: 'profile', label: 'My Profile', icon: UserIcon },
    ] : []),
    { id: 'contests', label: 'Contests', icon: Trophy },
    { id: 'active', label: 'Active Projects', icon: Layout },
  ];

  if (!user) return null;

  return (
    <aside className="w-64 bg-indigo-700 h-screen flex flex-col text-white sticky top-0 shrink-0 shadow-2xl">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={() => setView('home')}>
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <div className="w-5 h-5 bg-indigo-700 rounded-sm"></div>
          </div>
          <span className="font-black text-2xl tracking-tighter italic">GIGSPACE</span>
        </div>
        
        <nav className="space-y-6">
          {navItems.map((item) => (
            <div 
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex items-center gap-4 cursor-pointer group transition-colors ${
                currentView === item.id ? 'text-white' : 'text-indigo-300 hover:text-white'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full transition-colors ${
                currentView === item.id ? 'bg-indigo-300' : 'bg-transparent group-hover:bg-indigo-400'
              }`}></div>
              <item.icon className="w-4 h-4 opacity-70" />
              <span className="font-medium text-sm">{item.label}</span>
              {item.badge && (
                <span className="ml-auto bg-rose-500 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6 bg-indigo-800/50">
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-3 overflow-hidden">
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              className="w-10 h-10 rounded-full bg-indigo-400 border-2 border-indigo-300 flex items-center justify-center font-bold text-sm" 
              alt="avatar"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate leading-tight">{user.displayName || 'User'}</p>
              <p className="text-[10px] text-indigo-300 font-medium">
                {profile?.role === 'freelancer' ? 'Top Rated Freelancer' : 'Project Owner'}
              </p>
            </div>
          </div>
          <button onClick={logout} className="text-indigo-300 hover:text-rose-400 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

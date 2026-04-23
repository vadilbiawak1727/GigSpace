import React, { useEffect, useState, useRef } from 'react';
import { collection, query, where, onSnapshot, orderBy, doc, getDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { MessageSquare, Send, Search } from 'lucide-react';
import { formatTime } from '../lib/utils';
import { motion } from 'motion/react';

export function ChatList() {
  const { user } = useAuth();
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch chats where current user is a participant
  useEffect(() => {
    if (!user) return;

    const chatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(chatsQuery, async (snapshot) => {
      const chatsData = await Promise.all(snapshot.docs.map(async (chatDoc) => {
        const data = chatDoc.data();
        const otherId = data.participants.find((id: string = '') => id !== user.uid);
        const otherDoc = await getDoc(doc(db, 'users', otherId));
        return {
          id: chatDoc.id,
          ...data,
          otherUser: otherDoc.data()
        };
      }));
      setChats(chatsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch messages for selected chat
  useEffect(() => {
    if (!selectedChat) return;

    const messagesQuery = query(
      collection(db, 'chats', selectedChat.id, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [selectedChat]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || !user) return;

    try {
      await addDoc(collection(db, 'chats', selectedChat.id, 'messages'), {
        chatId: selectedChat.id,
        senderId: user.uid,
        text: newMessage,
        timestamp: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto h-[700px] flex bg-white rounded-[40px] shadow-2xl border-2 border-slate-100 overflow-hidden">
      {/* Sidebar - Chat List */}
      <div className="w-80 border-r-2 border-slate-50 flex flex-col shrink-0">
        <div className="p-6 border-b-2 border-slate-50">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Messages</h2>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full bg-slate-50 border-none rounded-xl py-3 pl-10 text-[10px] font-black uppercase tracking-widest placeholder-slate-400 focus:ring-0 focus:bg-slate-100 transition-colors" 
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => setSelectedChat(chat)}
              className={`p-6 flex gap-4 cursor-pointer transition-all border-l-4 ${
                selectedChat?.id === chat.id ? 'bg-indigo-50 border-indigo-500' : 'border-transparent hover:bg-slate-50'
              }`}
            >
              <div className="relative shrink-0">
                <img 
                  src={chat.otherUser?.photoURL || `https://ui-avatars.com/api/?name=${chat.otherUser?.displayName}`} 
                  alt="avatar" 
                  className="w-12 h-12 rounded-2xl object-cover bg-indigo-100 shadow-sm" 
                />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full shadow-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline">
                  <h4 className="font-black text-slate-800 truncate text-sm uppercase tracking-tighter">{chat.otherUser?.displayName || 'User'}</h4>
                  <span className="text-[9px] font-black text-slate-400 uppercase">2m ago</span>
                </div>
                <p className="text-xs text-slate-500 truncate font-medium mt-1">Click to view conversation</p>
              </div>
            </div>
          ))}
          {chats.length === 0 && (
            <div className="p-10 text-center text-slate-400 font-bold italic text-sm">
              <MessageSquare className="w-10 h-10 mx-auto mb-4 opacity-20" />
              No conversations yet.
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50/30">
        {selectedChat ? (
          <>
            <div className="p-6 bg-white border-b-2 border-slate-50 flex justify-between items-center shadow-sm relative z-10">
              <div className="flex items-center gap-3">
                 <img 
                   src={selectedChat.otherUser?.photoURL || `https://ui-avatars.com/api/?name=${selectedChat.otherUser?.displayName}`} 
                   alt="avatar" 
                   className="w-10 h-10 rounded-xl bg-indigo-100 object-cover shadow-sm font-black text-indigo-600 flex items-center justify-center" 
                 />
                 <div>
                    <h3 className="font-black text-slate-800 uppercase tracking-tighter">{selectedChat.otherUser?.displayName}</h3>
                    <div className="flex items-center gap-1.5">
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Now</span>
                    </div>
                 </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] p-4 rounded-3xl shadow-sm ${
                    msg.senderId === user?.uid 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border-2 border-slate-50 rounded-tl-none font-medium'
                  }`}>
                    <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                    <div className={`text-[9px] font-black uppercase tracking-widest mt-2 ${
                       msg.senderId === user?.uid ? 'text-indigo-200 text-right' : 'text-slate-300'
                    }`}>
                      {formatTime(msg.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-8 bg-white border-t-2 border-slate-50">
              <form onSubmit={sendMessage} className="flex gap-3 relative">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm font-bold focus:ring-0 focus:bg-slate-100 placeholder-slate-400 transition-colors"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button 
                  type="submit" 
                  className="bg-black text-white p-4 rounded-2xl shadow-xl hover:bg-indigo-600 active:scale-95 transition-all flex items-center justify-center shrink-0"
                >
                  <Send className="w-5 h-5 shadow-sm" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-10">
            <div className="w-24 h-24 bg-slate-100 rounded-[40px] flex items-center justify-center mb-6 shadow-sm">
               <MessageSquare className="w-12 h-12 text-slate-300" />
            </div>
            <h3 className="text-xl font-black italic tracking-tighter text-slate-400">Select a conversation</h3>
            <p className="text-[10px] font-black uppercase tracking-widest mt-2 text-slate-400">Start collaborating with your talent</p>
          </div>
        )}
      </div>
    </div>
  );
}

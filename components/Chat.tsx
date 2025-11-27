import React, { useState, useEffect, useRef } from 'react';
import { Language, ChatMessage, MessageType } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { playClickSound } from '../utils/sound';

interface ChatProps {
  language?: Language;
  soundEnabled?: boolean;
}

const CHANNELS = [
  { id: 'general', name: 'Global Chat', icon: '🌍' },
  { id: 'signals', name: 'VIP Signals', icon: '⚡' },
  { id: 'strategies', name: 'Strategies', icon: '🧠' },
  { id: 'support', name: 'Support', icon: '🛡️' },
];

// Allowed domains for links
const WHITELISTED_DOMAINS = ['deriv.com', 'binary.com', 'youtube.com', 't.me', 'tradebot.com'];

const COMMON_EMOJIS = ['🚀', '📉', '📈', '💰', '💸', '💎', '🙌', '🔥', '⚠️', '✅', '❌', '🤖', '🤔', '👀', '👍', '👎'];

export const Chat: React.FC<ChatProps> = ({ language = 'EN', soundEnabled = true }) => {
  const [activeChannel, setActiveChannel] = useState('general');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Initial System Message
    setMessages([{
      id: 'sys-1', 
      user: 'System', 
      text: `Welcome to #${activeChannel}. Security active: Non-verified links will be blocked.`, 
      timestamp: Date.now(), 
      isMe: false,
      type: 'system'
    }]);

    // Simulate incoming messages
    const interval = setInterval(() => {
      if (Math.random() > 0.85) {
        const randomUser = `Trader_${Math.floor(Math.random()*900)+100}`;
        const newMessage: ChatMessage = {
          id: Math.random().toString(36).substr(2, 9),
          user: randomUser,
          text: "Just hit TP on Volatility 100! 🚀",
          timestamp: Date.now(),
          isMe: false,
          type: 'text'
        };
        setMessages(prev => [...prev.slice(-50), newMessage]);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [activeChannel]);

  // Security: Link Validation
  const validateMessage = (text: string): string => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlRegex, (url) => {
      try {
        const domain = new URL(url).hostname.replace('www.', '');
        if (WHITELISTED_DOMAINS.some(d => domain.includes(d))) {
          return url; // Allowed
        }
        return '[🔒 LINK BLOCKED]';
      } catch (e) {
        return '[🔒 LINK BLOCKED]';
      }
    });
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;
    if (soundEnabled) playClickSound();
    
    const safeText = validateMessage(inputText);

    setMessages(prev => [...prev, {
      id: Math.random().toString(), 
      user: 'Me', 
      text: safeText, 
      timestamp: Date.now(), 
      isMe: true,
      type: 'text'
    }]);
    setInputText('');
    setShowEmojiPicker(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Simulate upload
    const objectUrl = URL.createObjectURL(file);
    let type: MessageType = 'file';
    if (file.type.startsWith('image/')) type = 'image';
    if (file.type.startsWith('video/')) type = 'video';

    setMessages(prev => [...prev, {
      id: Math.random().toString(),
      user: 'Me',
      text: '',
      timestamp: Date.now(),
      isMe: true,
      type: type,
      attachmentUrl: objectUrl,
      fileName: file.name
    }]);
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex bg-slate-900 rounded-xl border border-slate-800 shadow-2xl overflow-hidden animate-fade-in mb-20 lg:mb-0">
      {/* Sidebar Channels */}
      <div className="w-14 md:w-64 bg-slate-950 flex flex-col border-r border-slate-800">
         <div className="p-4 border-b border-slate-800 font-bold text-white hidden md:block text-lg tracking-tight">
            Community
         </div>
         <div className="flex-grow p-2 space-y-1 overflow-y-auto custom-scrollbar">
            {CHANNELS.map(ch => (
               <button
                 key={ch.id}
                 onClick={() => setActiveChannel(ch.id)}
                 className={`w-full flex items-center space-x-3 px-2 md:px-3 py-3 rounded-lg transition-all group justify-center md:justify-start ${activeChannel === ch.id ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-glow-blue' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}
               >
                  <span className="text-xl w-8 text-center filter drop-shadow-md">{ch.icon}</span>
                  <div className="hidden md:block text-left">
                      <span className="block text-sm font-bold">{ch.name}</span>
                      <span className="block text-[10px] opacity-60 font-mono"># {ch.id}</span>
                  </div>
                  {activeChannel === ch.id && <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full animate-pulse hidden md:block"></div>}
               </button>
            ))}
         </div>
         
         <div className="p-4 border-t border-slate-800 hidden md:block">
             <div className="bg-slate-900 rounded-lg p-3 border border-slate-800">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Safety Tip</p>
                <p className="text-xs text-slate-400">Never share your API token or password with anyone in chat.</p>
             </div>
         </div>
      </div>

      {/* Chat Area */}
      <div className="flex-grow flex flex-col bg-slate-900 relative">
         {/* Chat Header */}
         <div className="p-3 lg:p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/95 backdrop-blur z-10 shadow-md">
            <div>
                <h3 className="font-bold text-white flex items-center text-sm lg:text-lg">
                <span className="text-slate-500 mr-2">#</span>
                <span className="capitalize">{activeChannel}</span>
                </h3>
                <p className="text-[10px] lg:text-xs text-slate-500 hidden sm:block">
                    {activeChannel === 'general' ? 'Global discussion for all traders.' : 
                     activeChannel === 'signals' ? 'Real-time automated bot signals.' : 
                     'Strategy sharing and optimization.'}
                </p>
            </div>
            <div className="flex items-center space-x-2 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow-green"></span>
               <span className="text-[10px] lg:text-xs text-emerald-400 font-bold">2,438 Online</span>
            </div>
         </div>

         {/* Messages List */}
         <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-fixed relative">
            <div className="absolute inset-0 bg-slate-900/90 pointer-events-none"></div>
            
            {messages.map(msg => (
               <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'} relative z-10 group`}>
                  {!msg.isMe && msg.type !== 'system' && (
                     <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white mr-2 shadow-lg border border-white/10 mt-1 flex-shrink-0">
                        {msg.user.substring(0, 2).toUpperCase()}
                     </div>
                  )}
                  
                  {msg.type === 'system' ? (
                      <div className="w-full flex justify-center my-2">
                          <span className="bg-slate-800/80 text-slate-400 text-[10px] px-3 py-1 rounded-full border border-slate-700 text-center">{msg.text}</span>
                      </div>
                  ) : (
                      <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}>
                         {!msg.isMe && <span className="text-[10px] text-slate-400 mb-1 ml-1 font-bold">{msg.user}</span>}
                         
                         <div className={`px-4 py-2.5 rounded-2xl shadow-md text-sm relative ${
                             msg.isMe 
                             ? 'bg-blue-600 text-white rounded-tr-sm shadow-glow-blue/20' 
                             : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-sm'
                         }`}>
                            {msg.type === 'text' && <p className="whitespace-pre-wrap break-words text-xs lg:text-sm">{msg.text}</p>}
                            
                            {msg.type === 'image' && msg.attachmentUrl && (
                                <div className="rounded-lg overflow-hidden mb-1 border border-white/10">
                                    <img src={msg.attachmentUrl} alt="attachment" className="max-w-full max-h-60 object-cover" />
                                </div>
                            )}
                            
                            {msg.type === 'video' && msg.attachmentUrl && (
                                <div className="rounded-lg overflow-hidden mb-1 border border-white/10 max-w-full">
                                    <video controls src={msg.attachmentUrl} className="w-full" />
                                </div>
                            )}

                            {msg.type === 'file' && (
                                <div className="flex items-center space-x-3 bg-black/20 p-2 rounded-lg min-w-[150px] lg:min-w-[200px]">
                                    <div className="p-2 bg-slate-700 rounded">
                                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    </div>
                                    <div className="flex-grow overflow-hidden">
                                        <p className="text-xs font-bold truncate">{msg.fileName}</p>
                                        <p className="text-[10px] opacity-70">File Attachment</p>
                                    </div>
                                </div>
                            )}
                            
                            <div className={`text-[9px] mt-1 text-right ${msg.isMe ? 'text-blue-200' : 'text-slate-500'}`}>
                                {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                         </div>
                      </div>
                  )}
               </div>
            ))}
            <div ref={messagesEndRef} />
         </div>

         {/* Input Area */}
         <div className="p-3 lg:p-4 bg-slate-850 border-t border-slate-800 relative z-20">
            <form onSubmit={handleSend} className="flex gap-2 lg:gap-3 items-end">
               <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileUpload}
                  accept="image/*,video/*,.pdf,.txt,.csv"
               />
               
               <div className="flex-grow bg-slate-900 rounded-xl border border-slate-700 focus-within:border-blue-500 focus-within:shadow-glow-blue transition-all flex items-center pr-2">
                   <button 
                     type="button" 
                     onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                     className="p-2 lg:p-3 text-slate-400 hover:text-yellow-400 transition-colors"
                   >
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                   </button>
                   
                   <input 
                      type="text" 
                      value={inputText}
                      onChange={e => setInputText(e.target.value)}
                      placeholder={`Message #${activeChannel}...`}
                      className="flex-grow bg-transparent text-white py-3 text-sm focus:outline-none placeholder-slate-600 min-w-0"
                   />
                   
                   <button 
                     type="button" 
                     onClick={() => fileInputRef.current?.click()}
                     className="p-2 text-slate-400 hover:text-blue-400 transition-colors"
                     title="Upload File"
                   >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                   </button>
               </div>
               
               <button 
                 type="submit" 
                 disabled={!inputText.trim()}
                 className="p-3 bg-blue-600 rounded-xl text-white hover:bg-blue-500 shadow-lg hover:shadow-glow-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 flex-shrink-0"
               >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
               </button>
            </form>

            {/* Emoji Picker Popover */}
            {showEmojiPicker && (
                <div className="absolute bottom-20 left-4 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-3 grid grid-cols-4 gap-2 animate-fade-in z-50 w-64">
                   {COMMON_EMOJIS.map(emoji => (
                       <button 
                         key={emoji} 
                         onClick={() => addEmoji(emoji)}
                         className="text-2xl hover:bg-slate-700 rounded p-1 transition-colors"
                       >
                         {emoji}
                       </button>
                   ))}
                </div>
            )}
         </div>
      </div>
    </div>
  );
};
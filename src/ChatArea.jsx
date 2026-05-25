
import React, { useEffect, useRef } from 'react';
import { MessageSquare, ArrowLeft, Info } from 'lucide-react';
import ChatInputBar from './ChatInputBar';

export default function ChatArea({ 
  conversation, 
  messages, // Driven directly by live parent pipeline state
  recipient, 
  currentUser, // Provided for user matching 
  onBack, 
  onToggleContext, 
  onSendMessage, // Triggers socket emission
  onTyping // Triggers upstream typing indicators
}) {
  const messagesEndRef = useRef(null);

  // Auto-scroll logic to snap down to the newest incoming Socket.IO events
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!conversation || !recipient) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
        <MessageSquare className="w-12 h-12 animate-bounce mb-3 text-slate-300" />
        <p className="text-sm font-medium">Select an inbox loop to start real-time messaging</p>
      </div>
    );
  }

  // Handle local text submission and escalate to socket emitter
  const handleSendMessage = (text, attachments = []) => {
    if (!text.trim()) return;
    
    // Escalate text string up to the socket controller in ChatWorkspace
    onSendMessage(text);
  };

  return (
    <div className="w-full h-full flex flex-col bg-white">
      
      {/* CHAT DOCK HEADER */}
      <div className="h-16 border-b border-slate-200 px-4 flex items-center justify-between flex-shrink-0 bg-white shadow-xs z-10">
        <div className="flex items-center gap-3 min-w-0">
          
          {/* MOBILE ONLY BACK ARROW BUTTON */}
          <button 
            onClick={onBack}
            className="md:hidden p-1.5 -ml-1 rounded-lg text-slate-500 hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* SENDER META DETAIL */}
          <div className="relative flex-shrink-0">
            <img 
              src={recipient.avatar || 'https://via.placeholder.com/150'} 
              alt={recipient.name} 
              className="w-10 h-10 rounded-full object-cover bg-slate-100"
            />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${recipient.isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-sm truncate">{recipient.name}</h3>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                {recipient.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate">
              {recipient.isOnline ? 'Active on platform' : 'Offline'}
            </p>
          </div>
        </div>

        {/* METADATA BUTTON (Mobile/Tablet Viewports Trigger Overlays) */}
        <button 
          onClick={onToggleContext}
          className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 lg:hover:bg-white transition text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
        >
          <Info className="w-4 h-4" />
          <span className="hidden sm:inline">Context Details</span>
        </button>
      </div>

      {/* CHAT MESSAGE HISTORIC CANVASS FEED */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => {
          // Extract sender identifier string safely across both populated database schemas and quick live objects
          const senderId = typeof msg.sender === 'object' ? msg.sender?._id : msg.sender;
          const isMe = senderId === currentUser?._id;
          
          const senderRole = msg.sender?.role || 'user';
          const senderAvatar = msg.sender?.avatar || 'https://via.placeholder.com/150';
          const senderName = msg.sender?.name || 'User';
          
          return (
            <div 
              key={msg._id} 
              className={`flex items-end gap-2 max-w-[85%] sm:max-w-[75%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Recipient Avatar (only on inbound text bubbles) */}
              {!isMe && (
                <img 
                  src={senderAvatar} 
                  alt={senderName} 
                  className="w-7 h-7 rounded-full object-cover mb-1 flex-shrink-0 bg-slate-100"
                />
              )}

              <div>
                {/* Visual Bubble Layout wrapper */}
                <div className={`
                  p-3.5 rounded-2xl text-sm relative group transition-all duration-150 shadow-2xs
                  ${isMe 
                    ? 'bg-slate-900 text-white rounded-br-none' 
                    : 'bg-white text-slate-800 rounded-bl-none border border-slate-100'
                  }
                `}>
                  {/* Append explicit platform text roles inside message context for evaluation visibility */}
                  {!isMe && (
                    <span className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-tight">
                      {senderRole}
                    </span>
                  )}
                  
                  <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                </div>

                {/* Timestamps */}
                <span className={`block text-[10px] text-slate-400 mt-1 px-1 ${isMe ? 'text-right' : 'text-left'}`}>
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {/* Real-time Typing Indicator Status Loop */}
        {recipient.isTyping && (
          <div className="flex items-center gap-2 mr-auto max-w-[75%] pl-9">
            <div className="bg-white border border-slate-100 px-3 py-2 rounded-2xl rounded-bl-none shadow-2xs text-xs text-slate-500 italic flex items-center gap-1.5 animate-pulse">
              <span className="flex gap-0.5">
                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
              <span>{recipient.name} is typing...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* FOOTER TEXT CONTROL PANEL FORM */}
      <ChatInputBar 
        onSend={handleSendMessage} 
        onTyping={onTyping} // Connect typing triggers down to the keyboard listener input field
      />

    </div>
  );
}
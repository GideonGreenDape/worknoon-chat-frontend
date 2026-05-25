
import React from 'react';

export default function ConversationRow({ conversation, isActive, onSelect, currentUser }) {
  const counterpart = conversation.participants.find(p => p._id !== currentUser?._id);
  
  if (!counterpart) return null;

  // Format the role badge color to instantly clarify account context
  const roleBadgeStyles = {
    customer: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    merchant: 'bg-amber-50 text-amber-700 border-amber-200',
    designer: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    admin: 'bg-rose-50 text-rose-700 border-rose-200',
    agent: 'bg-slate-50 text-slate-700 border-slate-200' // Added explicitly for support channels
  };

   const rawTimestamp = conversation.lastMessageAt || conversation.lastMessage?.createdAt;
  const displayTime = rawTimestamp 
    ? new Date(rawTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

   const textSnippet = conversation.lastMessageText || conversation.lastMessage?.text || 'No messages yet';

  return (
    <div
      onClick={onSelect}
      className={`
        p-4 mx-2 my-1 rounded-xl cursor-pointer transition-all duration-200 flex items-start gap-3
        ${isActive 
          ? 'bg-slate-100 border-l-4 border-slate-900 shadow-xs' 
          : 'hover:bg-slate-50 bg-white border-l-4 border-transparent'
        }
      `}
    >
      {/* AVATAR WRAPPER WITH LIVE PRESENCE INDICATOR */}
      <div className="relative flex-shrink-0">
        <img
          src={counterpart.avatar || 'https://via.placeholder.com/150'} // Safety fallback avatar image
          alt={counterpart.name}
          className="w-11 h-11 rounded-full object-cover bg-slate-100"
        />
        {/* Online Status Dot */}
        <span className={`
          absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white
          ${counterpart.isOnline ? 'bg-emerald-500' : 'bg-slate-300'}
        `} />
      </div>

      {/* MID PANEL: TEXT META DATA */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <h4 className="font-semibold text-slate-900 truncate text-sm">
            {counterpart.name}
          </h4>
          
          {/* TIMESTAMPS */}
          <span className="text-xs text-slate-400 whitespace-nowrap">
            {displayTime}
          </span>
        </div>

        {/* ROLE CHIP */}
        <span className={`inline-block px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider rounded border ${roleBadgeStyles[counterpart.role] || 'bg-slate-100'}`}>
          {counterpart.role}
        </span>

        {/* CHAT MESSAGE SNIPPET OR TYPING INDICATOR */}
        <p className="text-xs mt-1.5 truncate">
          {counterpart.isTyping ? (
            <span className="text-emerald-600 font-medium italic animate-pulse">
              typing...
            </span>
          ) : (
            <span className={conversation.unreadCount > 0 ? 'text-slate-900 font-semibold' : 'text-slate-500'}>
              {textSnippet}
            </span>
          )}
        </p>
      </div>

      {/* RIGHT PANEL: UNREAD COUNT BADGE */}
      {conversation.unreadCount > 0 && (
        <div className="flex-shrink-0 min-w-[20px] h-5 bg-rose-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold px-1.5 shadow-sm mt-0.5">
          {conversation.unreadCount}
        </div>
      )}
    </div>
  );
}
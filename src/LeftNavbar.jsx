
import React from 'react';
import { MessageSquare, BarChart3, Settings, LogOut } from 'lucide-react';

export default function LeftNavbar({ activeView = 'chats', onViewChange, onLogout, currentUser }) {
  const navItems = [
    { id: 'chats', icon: <MessageSquare className="w-5 h-5" />, label: 'Inbox' },
    { id: 'analytics', icon: <BarChart3 className="w-5 h-5" />, label: 'Analytics' },
    { id: 'settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
  ];

  return (
    <div className="hidden md:flex flex-col items-center justify-between w-16 h-full bg-slate-900 text-white py-4 flex-shrink-0 z-20 shadow-xl">
      
      {/* TOP SECTION: PLATFORM LOGO */}
      <div className="flex flex-col items-center gap-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-black text-sm tracking-tighter shadow-md shadow-indigo-500/20 cursor-pointer">
          WN
        </div>

        {/* INTERACTIVE ITEM RAIL MAP */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isItemActive = item.id === activeView;
            
            return (
              <button
                key={item.id}
                title={item.label}
                onClick={() => onViewChange?.(item.id)}
                className={`
                  w-11 h-11 rounded-xl flex items-center justify-center text-lg relative transition group
                  ${isItemActive 
                    ? 'bg-white/10 text-white font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                {item.icon}
                
                {/* Active selection accent bar */}
                {isItemActive && (
                  <span className="absolute left-0 top-3 bottom-3 w-1 bg-indigo-400 rounded-r-md" />
                )}
                
                {/* Tooltip on hover */}
                <span className="absolute left-16 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* BOTTOM SECTION: USER PROFILE & LOGOUT */}
      <div className="flex flex-col items-center gap-4 w-full px-2">
        
        {/* LOGOUT SECURE ACTION TRIGGER */}
        <button
          onClick={onLogout}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition group relative"
          title="Sign out of workspace"
        >
          <LogOut className="w-5 h-5" />
          <span className="absolute left-16 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
            Sign Out
          </span>
        </button>

        {/* LOGGED IN USER AVATAR TRACK */}
        <div className="relative group cursor-pointer border border-slate-700 p-0.5 rounded-full">
          <img
            src={currentUser?.avatar || 'https://via.placeholder.com/150'}
            alt={currentUser?.name || 'User'}
            className="w-9 h-9 rounded-full object-cover bg-slate-800"
          />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900" />
          
          {/* Profile Quick Tooltip */}
          <div className="absolute left-16 bottom-0 bg-slate-800 p-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 min-w-[120px]">
            <p className="text-[11px] font-bold text-white truncate">{currentUser?.name || 'Authorized Account'}</p>
            <p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">{currentUser?.role || 'User'}</p>
          </div>
        </div>

      </div>
    </div>
  );
}
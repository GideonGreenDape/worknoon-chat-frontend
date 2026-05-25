// App.jsx
import React, { useState, useEffect } from 'react';
import ChatWorkspace from './ChatWorkspace';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  
  // Form input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState('agent');
  const [errorMessage, setErrorMessage] = useState('');

  // Auto-Login Check: Read saved sessions from localStorage on application startup
  useEffect(() => {
    const savedToken = localStorage.getItem('wn_token');
    const savedUser = localStorage.getItem('wn_user');
    
    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        
        // Normalize the ID field to guarantee downstream compatibility with _id rules
        if (parsedUser && !parsedUser._id && parsedUser.id) {
          parsedUser._id = parsedUser.id;
        }

        setToken(savedToken);
        setCurrentUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        console.error("Failed to restore cached session details", e);
        handleLogout();
      }
    }
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload = authMode === 'login' 
      ? { email, password } 
      : { name, email, password, role: selectedRole };

    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication handshake rejected.');
      }

      // Extract and normalize the user schema object 
      const userProfile = data.user || {};
      if (!userProfile._id && userProfile.id) {
        userProfile._id = userProfile.id;
      }

      // 1. Persist normalized session data to the browser storage
      localStorage.setItem('wn_token', data.token);
      localStorage.setItem('wn_user', JSON.stringify(userProfile));

      // 2. Commit data straight to active React global states
      setToken(data.token);
      setCurrentUser(userProfile);
      setIsAuthenticated(true);

      // Clear input fields safely
      setPassword('');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleLogout = () => {
    // Clear storage tracks cleanly
    localStorage.removeItem('wn_token');
    localStorage.removeItem('wn_user');
    
    // Reset layout visibility structures
    setToken(null);
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  // Guard Clause: Only step forward if the core token and verified _id tracking fields exist
  if (isAuthenticated && token && currentUser?._id) {
    return (
      <div className="w-screen h-screen overflow-hidden bg-slate-50">
        <ChatWorkspace token={token} currentUser={currentUser} onLogout={handleLogout} />
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-slate-50 font-sans p-4 antialiased">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xs relative overflow-hidden">
        
        {/* BACKGROUND GLOWS */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-violet-500/5 rounded-full blur-xl" />

        {/* LOGO TITLE BLOCK */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-black text-white text-base tracking-tighter mb-3">
            WN
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            {authMode === 'login' ? 'Welcome back to Worknoon' : 'Create your platform account'}
          </h2>
        </div>

        {/* ERROR NOTIFICATION ALERT BANNER */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold animate-shake">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* AUTH FORM ROUTE ENGINE */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authMode === 'signup' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Workspace Address</label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Secure Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all"
            />
          </div>

          {authMode === 'signup' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Assign Account Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all"
              >
                <option value="agent">Support Agent (Internal View)</option>
                <option value="merchant">Merchant / Store Vendor</option>
                <option value="designer">Custom Product Designer</option>
                <option value="admin">System Global Admin</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-slate-900 text-white font-bold text-xs py-3 rounded-xl hover:bg-slate-800 transition duration-150 mt-2 shadow-sm cursor-pointer"
          >
            {authMode === 'login' ? 'Sign In to Dashboard' : 'Complete Account Registration'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <button
            onClick={() => {
              setAuthMode(authMode === 'login' ? 'signup' : 'login');
              setErrorMessage('');
            }}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition duration-150 cursor-pointer"
          >
            {authMode === 'login' ? "Don't have an account? Sign up here" : "Already have an account? Sign in"}
          </button>
        </div>

      </div>
    </div>
  );
}
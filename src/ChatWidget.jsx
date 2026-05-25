
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, ShoppingBag } from 'lucide-react';
import { io } from 'socket.io-client';

export default function ChatWidget({ wpProductContext = null }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [anonymousId, setAnonymousId] = useState(null);
  
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // 1. Initialize anonymous customer details and establish a Socket pipeline
  useEffect(() => {
    // Generate or fetch a sticky anonymous tracking key for the shopper
    let anonId = localStorage.getItem('wn_anonymous_id');
    if (!anonId) {
      anonId = `anon_${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem('wn_anonymous_id', anonId);
    }
    setAnonymousId(anonId);

    // Establish link directly to the central coordination server
    socketRef.current = io('http://localhost:5000');

    // Automatically map existing conversation room if returning
    const savedConvId = localStorage.getItem('wn_active_conv_id');
    if (savedConvId) {
      setConversationId(savedConvId);
      socketRef.current.emit('join_conversation', savedConvId);
      fetchMessageArchive(savedConvId);
    }

    // Catch incoming replies from agents live
    socketRef.current.on('new_message', (incomingMessage) => {
      setMessages((prev) => [...prev, incomingMessage]);
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  // Auto-scroll layout thread to the freshest message entry
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessageArchive = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/chat/conversations/${id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Failed loading prior widget conversation log", err);
    }
  };

  const handleWidgetSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    let currentConvId = conversationId;

    // If this is the customer's first message, initialize the conversation context on the backend
    if (!currentConvId) {
      try {
        const res = await fetch('http://localhost:5000/api/chat/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            anonymousId,
            type: 'buyer-to-agent',
            context: wpProductContext // Injects current active product price/ID natively
          }),
        });
        const convData = await res.json();
        currentConvId = convData._id;
        setConversationId(currentConvId);
        localStorage.setItem('wn_active_conv_id', currentConvId);
        socketRef.current.emit('join_conversation', currentConvId);
      } catch (err) {
        console.error("Could not construct widget room parameters", err);
        return;
      }
    }

    // Dispatch message payload to the server pipeline
    const messagePayload = {
      conversationId: currentConvId,
      senderId: anonymousId,
      text: inputText,
      createdAt: new Date().toISOString()
    };

    socketRef.current.emit('send_message', messagePayload);
    setMessages((prev) => [...prev, messagePayload]);
    setInputText('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans antialiased text-slate-800">
      {/* FLOATING ACTION TRIGGER */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition cursor-pointer group"
        >
          <MessageSquare className="w-6 h-6 group-hover:rotate-6 transition-transform" />
          {wpProductContext && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white animate-pulse">
              1
            </span>
          )}
        </button>
      )}

      {/* CHOT PANEL INTERACTION CONTAINER */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[450px] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-in">
          
          {/* HEADER HEADER ROW */}
          <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              <div>
                <h3 className="text-xs font-bold tracking-tight">Store Support Assistant</h3>
                <p className="text-[10px] text-slate-400 font-medium">An agent will reply shortly</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* DYNAMIC PRODUCT ATTACHMENT CARD */}
          {wpProductContext && (
            <div className="bg-slate-50 border-b border-slate-100 p-2.5 flex items-center gap-2 text-xs">
              <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-500">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="flex-1 truncate">
                <p className="font-bold text-slate-900 truncate">Inquiring About: {wpProductContext.title}</p>
                <p className="text-[10px] font-semibold text-slate-500 mt-0.5">{wpProductContext.price}</p>
              </div>
            </div>
          )}

          {/* MESSAGES VIEW TRACK */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
            {messages.length === 0 && (
              <div className="text-center py-8 px-4">
                <p className="text-xs font-bold text-slate-900">Have a question about an item?</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Send a message below to start a live consult channel.</p>
              </div>
            )}
            
            {messages.map((msg, idx) => {
              const isMe = msg.senderId === anonymousId;
              return (
                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs font-medium leading-relaxed ${
                    isMe 
                      ? 'bg-indigo-600 text-white rounded-br-none shadow-xs' 
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-xs'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* MESSAGE DISPATCH COMPOSER */}
          <form onSubmit={handleWidgetSubmit} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask our workspace specialists..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all text-slate-800 placeholder-slate-400"
            />
            <button
              type="submit"
              className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </div>
  );
}
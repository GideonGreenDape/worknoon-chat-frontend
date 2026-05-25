
import React, { useState, useEffect } from "react";
import LeftNavbar from "./LeftNavbar";
import InboxList from "./InboxList";
import ChatArea from "./ChatArea";
import ContextSidebar from "./ContextSidebar";
import { socketService } from "./socketService";

export default function ChatWorkspace({ currentUser, token, onLogout }) {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // CORRECTION: Explicitly declare the missing layout view state tracking hook
  const [currentTab, setCurrentTab] = useState("chats"); // Options: 'chats' | 'analytics' | 'settings'

  // 1. LIFECYCLE LINK A: Boot Connection pipelines & Fetch Sidebar Rows
  useEffect(() => {
    if (!token || !currentUser?._id) return;

    let socket;

    try {
      // Connect socket cleanly using Bearer format to sync with server validation blocks
      socket = socketService.connect(`Bearer ${token}`);
      socketService.registerUser(currentUser._id);

      // Handle connection errors gracefully so they don't crash the UI thread
      socket.on("connect_error", (err) => {
        console.error("WebSocket connection authorization failed:", err.message);
        setLoading(false);
      });
    } catch (socketErr) {
      console.error("Socket initialization threw a fatal exception:", socketErr);
      setLoading(false);
    }

    const fetchConversations = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          "http://localhost:5000/api/chat/conversations",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error("Could not pull conversation logs");

        const data = await response.json();
        setConversations(data);

        // Safely set the first chat active ONLY if conversations exist
        if (data && data.length > 0) {
          setActiveId(data[0]._id);
        }
      } catch (err) {
        console.error("Failed to load initial conversations via REST API", err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();

    // Catch presence changes globally across your database scope
    if (socket) {
      socket.on("user_status_changed", ({ userId, status }) => {
        setConversations((prev) =>
          prev.map((conv) => ({
            ...conv,
            participants: conv.participants.map((p) =>
              p._id === userId ? { ...p, isOnline: status === "online" } : p
            ),
          }))
        );
      });
    }

    return () => {
      if (socket) {
        socket.off("user_status_changed");
        socket.off("connect_error");
      }
      socketService.disconnect();
    };
  }, [token, currentUser?._id]);

  // 2. LIFECYCLE LINK B: Handle Chat Room Swapping & Live Event Distribution Hooks
  useEffect(() => {
    if (!activeId || !token) {
      setMessages([]);
      return;
    }

    const socket = socketService.socket;
    if (!socket) return;

    socketService.joinConversation(activeId);

    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/chat/conversations/${activeId}/messages`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await response.json();
        setMessages(data);

        // Clear local unread notification metrics matching active id
        setConversations((prev) =>
          prev.map((c) => (c._id === activeId ? { ...c, unreadCount: 0 } : c))
        );
      } catch (err) {
        console.error("Failed loading chat messages archive", err);
      }
    };

    fetchMessages();

    // Core Event Catch: Intercept incoming new message packets
    socket.on("new_message", (incomingMessage) => {
      if (incomingMessage.conversationId === activeId) {
        setMessages((prev) => [...prev, incomingMessage]);
      } else {
        setConversations((prev) =>
          prev.map((c) =>
            c._id === incomingMessage.conversationId
              ? { ...c, unreadCount: (c.unreadCount || 0) + 1 }
              : c
          )
        );
      }

      // Re-order side-feed profiles, pushing freshest threads to top
      setConversations((prev) => {
        const target = prev.find((c) => c._id === incomingMessage.conversationId);
        if (!target) return prev;
        const updatedTarget = {
          ...target,
          lastMessageText: incomingMessage.text,
          lastMessageAt: incomingMessage.createdAt,
        };
        const remainder = prev.filter((c) => c._id !== incomingMessage.conversationId);
        return [updatedTarget, ...remainder];
      });
    });

    // Core Event Catch: Intercept incoming remote typing adjustments
    socket.on("typing_status_received", ({ conversationId, userId, isTyping }) => {
      if (conversationId !== activeId) return;
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv._id === conversationId) {
            return {
              ...conv,
              participants: conv.participants.map((p) =>
                p._id === userId ? { ...p, isTyping } : p
              ),
            };
          }
          return conv;
        })
      );
    });

    return () => {
      socket.off("new_message");
      socket.off("typing_status_received");
    };
  }, [activeId, token]);

  // 3. ACTION DISPATCH METHODS
  const handleSendMessageSubmit = (textString) => {
    if (!activeId || !currentUser?._id) return;
    socketService.emitMessage({
      conversationId: activeId,
      senderId: currentUser._id,
      text: textString,
    });
  };

  const handleTypingNotification = (isTypingState) => {
    if (!activeId || !currentUser?._id) return;
    socketService.emitTypingState(activeId, currentUser._id, isTypingState);
  };

  const activeConversation = conversations.find((c) => c._id === activeId);
  const recipient = activeConversation?.participants.find(
    (p) => p._id !== currentUser?._id
  );

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="w-8 h-8 border-4 border-t-indigo-500 border-slate-700 rounded-full animate-spin mb-4" />
        <p className="text-xs tracking-widest uppercase font-bold text-slate-400">
          Syncing Connected Authentication Pipeline...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen overflow-hidden flex bg-slate-50 font-sans text-slate-800 antialiased">
      <LeftNavbar
        activeView={currentTab}
        onViewChange={(tab) => setCurrentTab(tab)}
        currentUser={currentUser}
        onLogout={onLogout} // CORRECTION: Standardize with the core destruct function passed by parent props
      />

      {/* CONDITIONAL COMPONENT DRILLDOWN BASED ON THE LAYOUT RAIL DIRECTION STATE */}
      {currentTab === "chats" && (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-full relative">
          <div className={`${activeId ? "hidden" : "block"} md:block md:col-span-1 border-r border-slate-200 h-full bg-white`}>
            <InboxList
              conversations={conversations}
              activeId={activeId}
              onSelectChat={(id) => setActiveId(id)}
              currentUser={currentUser} // CORRECTION: Critical prop cascade injection for filtering logic
            />
          </div>

          <div className={`${activeId ? "block" : "hidden"} md:block md:col-span-2 lg:col-span-2 h-full bg-white`}>
            {activeId ? (
              <ChatArea
                conversation={activeConversation}
                messages={messages}
                recipient={recipient}
                currentUser={currentUser}
                onBack={() => setActiveId(null)}
                onSendMessage={handleSendMessageSubmit}
                onTyping={handleTypingNotification}
                onToggleContext={() => setShowDrawer(!showDrawer)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-center p-6">
                <div className="w-16 h-16 bg-white border border-slate-200 text-slate-400 rounded-2xl flex items-center justify-center text-xl shadow-xs mb-4">
                  💬
                </div>
                <h3 className="font-bold text-slate-900 tracking-tight">Your Inbox is Empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mt-1">
                  There are no open conversation loops matching your profile yet. Incoming inquiries will appear here live.
                </p>
              </div>
            )}
          </div>

          <div className="hidden lg:block lg:col-span-1 border-l border-slate-200 h-full bg-white">
            {activeId ? (
              <ContextSidebar conversation={activeConversation} recipient={recipient} />
            ) : (
              <div className="p-6 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider h-full flex items-center justify-center">
                No Profile Selected
              </div>
            )}
          </div>
        </div>
      )}

      {currentTab === "analytics" && (
        <div className="flex-1 p-8 bg-white h-full overflow-y-auto">
          <h2 className="text-xl font-bold text-slate-900">Workspace Analytics Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">Monitor pipeline activity logs and response metrics here.</p>
          <div className="mt-6 border border-dashed border-slate-200 rounded-2xl p-12 text-center text-xs font-medium text-slate-400">
            Performance graphs and agent response intervals are syncing...
          </div>
        </div>
      )}

      {currentTab === "settings" && (
        <div className="flex-1 p-8 bg-white h-full overflow-y-auto">
          <h2 className="text-xl font-bold text-slate-900">System Control Preferences</h2>
          <p className="text-xs text-slate-400 mt-1">Configure Webhook pipelines, notification routing, and client triggers.</p>
          <div className="mt-6 border border-dashed border-slate-200 rounded-2xl p-12 text-center text-xs font-medium text-slate-400">
            Account operational configurations loaded from MongoDB cluster.
          </div>
        </div>
      )}

      {/* MOBILE SLIDE-OVER CONTEXT DRAWER */}
      {showDrawer && activeConversation && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" onClick={() => setShowDrawer(false)} />
          <div className="relative w-80 max-w-full h-full bg-white shadow-2xl flex flex-col z-10">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Context Workspace</h3>
              <button onClick={() => setShowDrawer(false)} className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ContextSidebar conversation={activeConversation} recipient={recipient} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
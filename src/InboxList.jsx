
import React, { useState } from "react";
import { Search, Inbox } from "lucide-react";
import ConversationRow from "./ConversationRow";

export default function InboxList({
  conversations,
  activeId,
  onSelectChat,
  currentUser,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all"); // 'all' | 'buyer-to-agent' | 'buyer-to-merchant' | 'buyer-to-designer'

  // Filter conversations down based on search queries and category tags safely
  const filteredConversations = conversations.filter((conv) => {
     const counterpart = conv.participants.find(
      (p) => p._id !== currentUser?._id,
    );

     const counterpartName = counterpart?.name || "Unknown User";

    const matchesSearch = counterpartName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || conv.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* FEED HEADER PANEL */}
      <div className="p-4 pb-2 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Conversations</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Total active loops: {filteredConversations.length}
          </p>
        </div>

        {/* DROPDOWN FILTER LAYOUT MODIFIER */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 font-medium text-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400"
        >
          <option value="all">All Channels</option>
          <option value="buyer-to-agent">Support Chats</option>
          <option value="buyer-to-merchant">Merchant Inquiries</option>
          <option value="buyer-to-designer">Designer Briefs</option>
        </select>
      </div>

      {/* SEARCH INPUT BAR */}
      <div className="px-4 py-2 relative flex items-center">
        <input
          type="text"
          placeholder="Search conversation thread..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all duration-150"
        />
        <Search className="absolute left-7 text-slate-400 w-4 h-4 pointer-events-none" />
      </div>

      {/* SCROLLABLE CARD INBOX WRAPPER */}
      <div className="flex-1 overflow-y-auto pt-2 pb-4">
        {filteredConversations.length > 0 ? (
          filteredConversations.map((conv) => (
            <ConversationRow
              key={conv._id}
              conversation={conv}
              isActive={conv._id === activeId}
              onSelect={() => onSelectChat(conv._id)}
              currentUser={currentUser}
            />
          ))
        ) : (
          <div className="h-40 flex flex-col items-center justify-center text-center p-4">
            <Inbox className="w-8 h-8 text-slate-300" />
            <p className="text-xs font-medium text-slate-400 mt-2">
              No matching loops found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

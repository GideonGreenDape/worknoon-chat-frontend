// mockData.ts

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'agent' | 'customer' | 'designer' | 'merchant';
  avatar: string;
  isOnline: boolean;
  isTyping?: boolean;
}

export interface ConversationContext {
  platform: 'woocommerce' | 'custom';
  productId?: string;
  productName?: string;
  productPrice?: string;
  productImage?: string;
  productUrl?: string;
  orderId?: string;
  orderStatus?: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  sender: UserProfile;
  text: string;
  attachments?: string[];
  isReadBy: string[]; // User IDs who read this message
  createdAt: string;
}

export interface Conversation {
  _id: string;
  type: 'buyer-to-agent' | 'buyer-to-merchant' | 'buyer-to-designer';
  participants: UserProfile[];
  context: ConversationContext;
  unreadCount: number;
  lastMessage?: {
    text: string;
    createdAt: string;
  };
}

// Simulated active logged-in user (e.g., Support Agent or Merchant)
export const CURRENT_MOCK_USER: UserProfile = {
  _id: "user_agent_99",
  name: "Raihan Fikri",
  email: "raihan@worknoon.com",
  role: "agent",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  isOnline: true
};

// Seed conversations for the Inbox Feed list
export const mockConversations: Conversation[] = [
  {
    _id: "conv_001",
    type: "buyer-to-agent",
    unreadCount: 2,
    participants: [
      {
        _id: "user_cust_01",
        name: "Emily Johnson",
        email: "emily@example.com",
        role: "customer",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
        isOnline: true,
        isTyping: true
      },
      CURRENT_MOCK_USER
    ],
    context: {
      platform: "woocommerce",
      orderId: "WC-88491",
      orderStatus: "Processing"
    },
    lastMessage: {
      text: "Yes, sure. I need more storage and better server capacity.",
      createdAt: "2026-05-23T19:22:00.000Z"
    }
  },
  {
    _id: "conv_002",
    type: "buyer-to-merchant",
    unreadCount: 0,
    participants: [
      {
        _id: "user_cust_02",
        name: "David Newman",
        email: "david@example.com",
        role: "customer",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
        isOnline: false
      },
      {
        _id: "user_merch_01",
        name: "John's Furniture Hub",
        email: "john@merch.com",
        role: "merchant",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80",
        isOnline: true
      }
    ],
    context: {
      platform: "woocommerce",
      productId: "prod_table_09",
      productName: "Handcrafted Oak Dining Table",
      productPrice: "$540.00",
      productImage: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=150&auto=format&fit=crop&q=80"
    },
    lastMessage: {
      text: "Is this dark wood options available for shipping?",
      createdAt: "2026-05-23T18:45:00.000Z"
    }
  }
];

// Seed chat stream entries for Conversation "conv_001"
export const mockMessages: Record<string, Message[]> = {
  "conv_001": [
    {
      _id: "msg_101",
      conversationId: "conv_001",
      sender: {
        _id: "user_cust_01",
        name: "Emily Johnson",
        email: "emily@example.com",
        role: "customer",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
        isOnline: true
      },
      text: "Hi, I need more storage and better server capacity.",
      createdAt: "2026-05-23T19:10:00.000Z",
      isReadBy: ["user_cust_01", "user_agent_99"]
    },
    {
      _id: "msg_102",
      conversationId: "conv_001",
      sender: CURRENT_MOCK_USER,
      text: "Hello! I can assist with that. Are you looking for both additional storage and server upgrades? Can I transfer you to a customer service agent for further assistance?",
      createdAt: "2026-05-23T19:15:00.000Z",
      isReadBy: ["user_cust_01", "user_agent_99"]
    },
    {
      _id: "msg_103",
      conversationId: "conv_001",
      sender: {
        _id: "user_cust_01",
        name: "Emily Johnson",
        email: "emily@example.com",
        role: "customer",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
        isOnline: true
      },
      text: "Yes, sure.",
      createdAt: "2026-05-23T19:22:00.000Z",
      isReadBy: ["user_cust_01"]
    }
  ]
};
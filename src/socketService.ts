// socketService.ts
import { io, Socket } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:5000';

class SocketService {
  public socket: Socket | null = null;

  // Initialize the connection using the authenticated user's JWT
  public connect(token: string): Socket {
    if (!this.socket) {
      this.socket = io(BACKEND_URL, {
        auth: { token },
        autoConnect: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('⚡ Connected to WebSockets central pipeline');
      });

      this.socket.on('disconnect', () => {
        console.log('🛑 Disconnected from WebSockets server');
      });
    }
    return this.socket;
  }

  // Register user identity to match user IDs with socket channels
  public registerUser(userId: string): void {
    this.socket?.emit('register_user', userId);
  }

  // Tell the server we are entering a specific conversation room
  public joinConversation(conversationId: string): void {
    this.socket?.emit('join_room', conversationId);
  }

  // Fire a live message across the open wire
  public emitMessage(payload: {
    conversationId: string;
    senderId: string;
    text: string;
    attachments?: string[];
  }): void {
    this.socket?.emit('send_message', payload);
  }

  // Broadcast active typing alerts to other participants
  public emitTypingState(conversationId: string, userId: string, isTyping: boolean): void {
    this.socket?.emit('typing_state_change', { conversationId, userId, isTyping });
  }

  // Disconnect cleanly on logout
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
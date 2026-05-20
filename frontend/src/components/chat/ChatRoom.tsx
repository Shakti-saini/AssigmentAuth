"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Socket } from "socket.io-client";
import socketClient from "@/lib/socket";
import { AuthService } from "@/lib/auth";
import { ApiService } from "@/lib/api";
import { User, Message } from "@/types";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import AISidebar from "./AISidebar";
import OnlineUsers from "./OnlineUsers";
import ChatHeader from "./ChatHeader";
import PaymentModal from "../payment/PaymentModal";
import PaymentSuccessToast from "../payment/PaymentSuccessToast";

interface Props {
  initialUser: User;
}

export default function ChatRoom({ initialUser }: Props) {
  const [user, setUser] = useState<User>(initialUser);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // AI state
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [summary, setSummary] = useState<string>("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [aiError, setAiError] = useState<string>("");

  const [connected, setConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    const token = AuthService.getToken();
    if (!token) return;

    const socket = socketClient.connect(token);
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("message:history", (history: Message[]) => {
      setMessages(history);
    });

    socket.on("message:received", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("users:online", (users: User[]) => {
      setOnlineUsers(users);
    });

    socket.on("user:typing", ({ user: name, isTyping }: { user: string; isTyping: boolean }) => {
      setTypingUser(isTyping ? name : null);
    });

    // ✅ Real-time WebSocket update after payment success
    socket.on("payment:premium_granted", ({ userId }: { userId: string }) => {
      // Update online users list — show crown badge to everyone
      setOnlineUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isPremium: true } : u))
      );

      // If it's the current user, update their state too
      if (userId === user.id) {
        setUser((prev) => ({ ...prev, isPremium: true }));
      }
    });

    return () => {
      socketClient.disconnect();
    };
  }, [user.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSendMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    socketClient.sendMessage(text);
    socketClient.setTyping(false);
  }, []);

  const handleTyping = useCallback((isTyping: boolean) => {
    socketClient.setTyping(isTyping);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        socketClient.setTyping(false);
      }, 3000);
    }
  }, []);

  // ✅ AI: Suggest Reply — open AI panel and fetch suggestions
  const handleSuggestReply = useCallback(async () => {
    if (messages.length === 0) {
      setAiError("No messages yet to suggest a reply for.");
      setShowAI(true);
      return;
    }
    setShowAI(true);
    setLoadingSuggestions(true);
    setSuggestions([]);
    setAiError("");
    try {
      const lastMsg = messages[messages.length - 1].text;
      const s = await ApiService.suggestReply(lastMsg);
      setSuggestions(s);
    } catch (err: any) {
      setAiError("Failed to get suggestions. Check Gemini API key.");
    } finally {
      setLoadingSuggestions(false);
    }
  }, [messages]);

  // ✅ AI: Summarize — premium gate, then fetch summary
  const handleSummarize = useCallback(async () => {
    if (!user.isPremium) {
      setShowPayment(true);
      return;
    }
    setShowAI(true);
    setLoadingSummary(true);
    setSummary("");
    setAiError("");
    try {
      const s = await ApiService.summarizeChat();
      setSummary(s);
    } catch (err: any) {
      setAiError("Failed to summarize. Try again.");
    } finally {
      setLoadingSummary(false);
    }
  }, [user.isPremium]);

  // ✅ Payment success: update token + user state + show toast + trigger WebSocket broadcast
  const handlePaymentSuccess = useCallback((newToken: string) => {
    AuthService.setToken(newToken);
    const updatedUser = AuthService.getCurrentUser();
    if (updatedUser) setUser(updatedUser);
    setShowPayment(false);
    setShowSuccessToast(true);
  }, []);

  const handleLogout = useCallback(() => {
    socketClient.disconnect();
    AuthService.logout();
    window.location.href = "/";
  }, []);

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Left sidebar - Online Users */}
      <aside className="hidden md:flex w-64 flex-col bg-surface-2 border-r border-white border-opacity-5">
        <OnlineUsers users={onlineUsers} currentUserId={user.id} />
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <ChatHeader
          user={user}
          connected={connected}
          onLogout={handleLogout}
          onSuggestReply={handleSuggestReply}
          onSummarize={handleSummarize}
          onUpgrade={() => setShowPayment(true)}
        />

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
              <div className="text-5xl mb-3">💬</div>
              <p className="text-lg font-medium">No messages yet</p>
              <p className="text-sm">Be the first to say something!</p>
            </div>
          )}
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.user.id === user.id}
            />
          ))}
          {typingUser && (
            <div className="flex items-center gap-2 text-slate-400 text-sm pl-2">
              <div className="flex gap-1">
                <span className="typing-dot w-2 h-2 bg-primary rounded-full inline-block" />
                <span className="typing-dot w-2 h-2 bg-primary rounded-full inline-block" />
                <span className="typing-dot w-2 h-2 bg-primary rounded-full inline-block" />
              </div>
              <span>{typingUser} is typing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <MessageInput
          onSend={handleSendMessage}
          onTyping={handleTyping}
          onSuggestReply={handleSuggestReply}
        />
      </main>

      {/* Right sidebar - AI Panel */}
      {showAI && (
        <aside className="w-80 border-l border-white border-opacity-5 bg-surface-2 flex flex-col">
          <AISidebar
            suggestions={suggestions}
            summary={summary}
            loadingSuggestions={loadingSuggestions}
            loadingSummary={loadingSummary}
            aiError={aiError}
            isPremium={user.isPremium}
            onSelectSuggestion={(text) => {
              handleSendMessage(text);
              setShowAI(false);
            }}
            onSuggestReply={handleSuggestReply}
            onSummarize={handleSummarize}
            onClose={() => setShowAI(false)}
          />
        </aside>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal
          user={user}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPayment(false)}
        />
      )}

      {/* Payment Success Toast */}
      {showSuccessToast && (
        <PaymentSuccessToast onClose={() => setShowSuccessToast(false)} />
      )}
    </div>
  );
}

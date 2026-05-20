"use client";

import { useState, useRef, useCallback } from "react";
import { Send, Sparkles } from "lucide-react";

interface Props {
  onSend: (text: string) => void;
  onTyping: (isTyping: boolean) => void;
  onSuggestReply: () => void;
}

export default function MessageInput({ onSend, onTyping, onSuggestReply }: Props) {
  const [text, setText] = useState("");
  const isTypingRef = useRef(false);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setText(val);

      if (val.length > 0 && !isTypingRef.current) {
        isTypingRef.current = true;
        onTyping(true);
      } else if (val.length === 0 && isTypingRef.current) {
        isTypingRef.current = false;
        onTyping(false);
      }
    },
    [onTyping]
  );

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
    isTypingRef.current = false;
    onTyping(false);
  }, [text, onSend, onTyping]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <div className="px-4 py-3 bg-surface-2 border-t border-white border-opacity-5">
      <div className="flex items-center gap-2">
        <button
          onClick={onSuggestReply}
          className="p-2 rounded-xl text-primary hover:bg-primary hover:bg-opacity-20 transition-all flex-shrink-0"
          title="AI Suggest Reply"
        >
          <Sparkles size={20} />
        </button>

        <input
          type="text"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-surface-3 text-white placeholder-slate-500 px-4 py-2.5 rounded-xl text-sm border border-white border-opacity-5 focus:border-primary focus:border-opacity-50 outline-none transition-all"
        />

        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className="p-2.5 rounded-xl bg-primary text-white hover:bg-primary-dark transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
        >
          <Send size={18} />
        </button>
      </div>
      <p className="text-xs text-slate-600 mt-1.5 text-center">
        Press Enter to send • Click ✨ for AI suggestions
      </p>
    </div>
  );
}

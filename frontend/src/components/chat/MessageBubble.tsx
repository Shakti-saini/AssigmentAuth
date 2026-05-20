"use client";

import Image from "next/image";
import { Message } from "@/types";

interface Props {
  message: Message;
  isOwn: boolean;
}

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessageBubble({ message, isOwn }: Props) {
  return (
    <div
      className={`flex gap-2 items-end message-enter ${
        isOwn ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      {!isOwn && (
        <div className="flex-shrink-0 mb-1">
          {message.user.avatar ? (
            <Image
              src={message.user.avatar}
              alt={message.user.name}
              width={32}
              height={32}
              className="rounded-full"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">
              {message.user.name[0]}
            </div>
          )}
        </div>
      )}

      {/* Bubble */}
      <div
        className={`flex flex-col max-w-xs lg:max-w-md ${
          isOwn ? "items-end" : "items-start"
        }`}
      >
        {!isOwn && (
          <div className="flex items-center gap-1 mb-1 px-1">
            <span className="text-xs font-medium text-slate-300">
              {message.user.name}
            </span>
            {message.user.isPremium && (
              <span className="text-xs">👑</span>
            )}
          </div>
        )}
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isOwn
              ? "bg-primary text-white rounded-br-sm"
              : "bg-surface-3 text-slate-200 rounded-bl-sm"
          }`}
        >
          {message.text}
        </div>
        <span className="text-xs text-slate-500 mt-1 px-1">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

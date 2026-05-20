"use client";

import Image from "next/image";
import { User } from "@/types";
import { LogOut, Sparkles, FileText, Crown, Wifi, WifiOff } from "lucide-react";

interface Props {
  user: User;
  connected: boolean;
  onLogout: () => void;
  onSuggestReply: () => void;
  onSummarize: () => void;
  onUpgrade: () => void;
}

export default function ChatHeader({
  user,
  connected,
  onLogout,
  onSuggestReply,
  onSummarize,
  onUpgrade,
}: Props) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-surface-2 border-b border-white border-opacity-5">
      {/* Room info */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-primary bg-opacity-20 flex items-center justify-center text-xl">
            🌐
          </div>
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-surface-2 ${
              connected ? "bg-green-400" : "bg-red-400"
            }`}
          />
        </div>
        <div>
          <h2 className="font-semibold text-white text-sm">Global Chat Room</h2>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            {connected ? (
              <><Wifi size={10} className="text-green-400" /> Connected</>
            ) : (
              <><WifiOff size={10} className="text-red-400" /> Reconnecting...</>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onSuggestReply}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-primary bg-opacity-20 text-primary hover:bg-opacity-30 transition-all"
          title="Get AI reply suggestions"
        >
          <Sparkles size={14} />
          <span className="hidden sm:inline">Suggest Reply</span>
        </button>

        <button
          onClick={onSummarize}
          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all ${
            user.isPremium
              ? "bg-yellow-500 bg-opacity-20 text-yellow-400 hover:bg-opacity-30"
              : "bg-surface-3 text-slate-400 hover:bg-opacity-60"
          }`}
          title={user.isPremium ? "Summarize chat" : "Premium feature"}
        >
          {user.isPremium ? <FileText size={14} /> : <Crown size={14} />}
          <span className="hidden sm:inline">
            {user.isPremium ? "Summarize" : "Premium"}
          </span>
        </button>

        {!user.isPremium && (
          <button
            onClick={onUpgrade}
            className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-accent bg-opacity-20 text-accent hover:bg-opacity-30 transition-all"
          >
            <Crown size={14} />
            Upgrade
          </button>
        )}

        {/* User avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-white border-opacity-10 ml-1">
          <div className="relative">
            {user.avatar ? (
              <Image
                src={user.avatar}
                alt={user.name}
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-white">
                {user.name[0]}
              </div>
            )}
            {user.isPremium && (
              <span className="absolute -top-1 -right-1 text-xs">👑</span>
            )}
          </div>
          <span className="hidden sm:block text-sm text-white font-medium">
            {user.name.split(" ")[0]}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white hover:bg-opacity-10 transition-all"
          title="Logout"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}

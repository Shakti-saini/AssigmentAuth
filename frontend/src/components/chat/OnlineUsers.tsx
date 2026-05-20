"use client";

import Image from "next/image";
import { User } from "@/types";

interface Props {
  users: User[];
  currentUserId: string;
}

export default function OnlineUsers({ users, currentUserId }: Props) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-white border-opacity-5">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Online — {users.length}
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {users.map((user) => (
          <div
            key={user.id}
            className={`flex items-center gap-2 px-2 py-2 rounded-lg ${
              user.id === currentUserId ? "bg-white bg-opacity-5" : "hover:bg-white hover:bg-opacity-5"
            } transition-colors`}
          >
            <div className="relative flex-shrink-0">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.name}
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">
                  {user.name[0]}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-surface-2" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-sm text-white truncate font-medium">
                  {user.id === currentUserId ? `${user.name.split(" ")[0]} (You)` : user.name.split(" ")[0]}
                </p>
                {user.isPremium && <span className="text-xs flex-shrink-0">👑</span>}
              </div>
              <p className="text-xs text-green-400">Online</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

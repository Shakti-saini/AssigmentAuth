"use client";

import { useRouter } from "next/navigation";

export default function AuthErrorPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="text-center">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-xl font-semibold text-white mb-2">Login Failed</h2>
        <p className="text-slate-400 mb-6">Something went wrong with Google authentication.</p>
        <button
          onClick={() => router.push("/")}
          className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-lg transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

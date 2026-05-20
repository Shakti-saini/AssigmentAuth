"use client";

import { BACKEND_URL } from "@/lib/auth";

export default function LoginPage() {
  const handleGoogleLogin = () => {
    window.location.href = `${BACKEND_URL}/auth/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary opacity-10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-accent opacity-10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary bg-opacity-20 border border-primary border-opacity-30 mb-6">
            <span className="text-4xl">🤖</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">AI Chat</h1>
          <p className="text-slate-400 text-lg">
            Real-time conversations powered by Gemini AI
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            { icon: "⚡", label: "Real-time messaging" },
            { icon: "🤖", label: "AI reply suggestions" },
            { icon: "📝", label: "Chat summarization" },
            { icon: "👥", label: "Live online users" },
          ].map((feature) => (
            <div
              key={feature.label}
              className="flex items-center gap-2 bg-surface-2 rounded-xl p-3 border border-white border-opacity-5"
            >
              <span className="text-xl">{feature.icon}</span>
              <span className="text-sm text-slate-300">{feature.label}</span>
            </div>
          ))}
        </div>

        {/* Login Card */}
        <div className="bg-surface-2 border border-white border-opacity-10 rounded-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-1 text-center">
            Welcome back
          </h2>
          <p className="text-slate-400 text-sm text-center mb-6">
            Sign in to join the conversation
          </p>

          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 font-medium py-3 px-6 rounded-xl hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-xs text-slate-500 mt-4">
            By signing in, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}

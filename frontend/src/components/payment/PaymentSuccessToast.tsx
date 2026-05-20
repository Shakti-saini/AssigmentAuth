"use client";

import { useEffect } from "react";
import { Crown, X, CheckCircle } from "lucide-react";

interface Props {
  onClose: () => void;
}

export default function PaymentSuccessToast({ onClose }: Props) {
  // Auto-dismiss after 5 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
      <div className="flex items-start gap-3 bg-surface-2 border border-green-500 border-opacity-40 rounded-2xl px-5 py-4 shadow-2xl max-w-sm">
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-green-500 bg-opacity-20 flex items-center justify-center flex-shrink-0">
          <CheckCircle size={20} className="text-green-400" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-white">Payment Successful!</p>
            <Crown size={14} className="text-yellow-400" />
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            You are now a Premium member. Chat summarization is unlocked!
          </p>
          {/* Progress bar */}
          <div className="mt-2 h-0.5 w-full bg-white bg-opacity-10 rounded-full overflow-hidden">
            <div className="h-full bg-green-400 rounded-full animate-shrink" />
          </div>
        </div>

        {/* Close */}
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-white transition-colors flex-shrink-0"
        >
          <X size={14} />
        </button>
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        .animate-shrink {
          animation: shrink 5s linear forwards;
        }
      `}</style>
    </div>
  );
}

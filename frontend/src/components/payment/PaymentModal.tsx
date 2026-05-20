"use client";

import { useState, useEffect } from "react";
import { X, Crown, Check, Loader2, AlertCircle, Shield, Zap } from "lucide-react";
import { ApiService } from "@/lib/api";
import { User } from "@/types";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface Props {
  user: User;
  onSuccess: (newToken: string) => void;
  onClose: () => void;
}

type Step = "plan" | "processing" | "verifying";

const PREMIUM_FEATURES = [
  { icon: "📝", label: "AI Chat Summarization", desc: "Summarize entire chat with Gemini" },
  { icon: "👑", label: "Premium Crown Badge", desc: "Stand out with a premium badge" },
  { icon: "⚡", label: "Instant Upgrade", desc: "Access unlocked immediately after payment" },
  { icon: "🔒", label: "Future Premium Features", desc: "Get all upcoming premium features" },
];

export default function PaymentModal({ user, onSuccess, onClose }: Props) {
  const [step, setStep] = useState<Step>("plan");
  const [error, setError] = useState("");
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay SDK dynamically
  useEffect(() => {
    const existing = document.getElementById("razorpay-script");
    if (existing) {
      setRazorpayLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => setError("Failed to load payment SDK. Check your internet connection.");
    document.body.appendChild(script);
  }, []);

  const handlePayment = async () => {
    if (!razorpayLoaded) {
      setError("Payment SDK not loaded yet. Please wait...");
      return;
    }
    setError("");
    setStep("processing");

    try {
      // Step 1: Create Razorpay order on backend
      const order = await ApiService.createPaymentOrder();

      // Step 2: Open Razorpay checkout
      const options = {
        key: order.keyId,
        amount: order.amount,          // in paise
        currency: order.currency,       // INR
        name: "AI Chat Premium",
        description: "Unlock Premium Features",
        image: "/logo.png",
        order_id: order.orderId,        // from backend
        prefill: {
          name: user.name,
          email: user.email,
        },
        notes: {
          userId: user.id,
        },
        theme: {
          color: "#6C63FF",
        },
        // Step 3: On payment success → verify on backend
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStep("verifying");
          try {
            const result = await ApiService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (result.success) {
              // Pass new JWT (with isPremium: true) to parent
              onSuccess(result.token);
            } else {
              setError("Payment verification failed. Contact support with payment ID: " + response.razorpay_payment_id);
              setStep("plan");
            }
          } catch (err: any) {
            setError(
              err?.response?.data?.error ||
              "Verification failed. Contact support with payment ID: " + response.razorpay_payment_id
            );
            setStep("plan");
          }
        },
        modal: {
          ondismiss: () => {
            setStep("plan");
          },
          animation: true,
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", (response: any) => {
        setError(`Payment failed: ${response.error.description}`);
        setStep("plan");
      });

      rzp.open();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to create payment order. Try again.");
      setStep("plan");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-surface-2 rounded-2xl border border-white border-opacity-10 shadow-2xl overflow-hidden">

        {/* ── CLOSE BUTTON ── */}
        <button
          onClick={onClose}
          disabled={step === "verifying"}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-xl bg-white bg-opacity-10 hover:bg-opacity-20 text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <X size={16} />
        </button>

        {/* ── GRADIENT HEADER ── */}
        <div className="bg-gradient-to-br from-primary via-purple-600 to-accent px-6 pt-8 pb-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white bg-opacity-20 flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
            <Crown size={32} className="text-yellow-300" />
          </div>
          <h2 className="text-2xl font-bold text-white">Upgrade to Premium</h2>
          <p className="text-white text-opacity-75 text-sm mt-1">
            Unlock the full power of Gemini AI
          </p>
        </div>

        {/* ── PRICE BADGE ── */}
        <div className="flex justify-center -mt-5 mb-5">
          <div className="bg-surface-2 border-2 border-primary rounded-full px-6 py-2 shadow-xl">
            <span className="text-2xl font-bold text-white">₹499</span>
            <span className="text-slate-400 text-sm ml-1.5">one-time · no subscription</span>
          </div>
        </div>

        <div className="px-6 pb-6">
          {/* ── FEATURES LIST ── */}
          <ul className="space-y-3 mb-5">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f.label} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary bg-opacity-15 flex items-center justify-center flex-shrink-0 text-base">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{f.label}</p>
                  <p className="text-xs text-slate-400">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* ── ERROR ── */}
          {error && (
            <div className="flex items-start gap-2 bg-red-500 bg-opacity-10 border border-red-500 border-opacity-30 rounded-xl px-4 py-3 mb-4">
              <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* ── CTA BUTTON ── */}
          {step === "plan" && (
            <button
              onClick={handlePayment}
              disabled={!razorpayLoaded}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
            >
              {!razorpayLoaded ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Loading payment...
                </>
              ) : (
                <>
                  <Crown size={18} />
                  Pay ₹499 &amp; Upgrade Now
                </>
              )}
            </button>
          )}

          {step === "processing" && (
            <div className="w-full py-3.5 rounded-xl bg-primary bg-opacity-30 flex items-center justify-center gap-2 text-primary text-sm font-medium border border-primary border-opacity-30">
              <Loader2 size={18} className="animate-spin" />
              Opening Razorpay checkout...
            </div>
          )}

          {step === "verifying" && (
            <div className="w-full py-3.5 rounded-xl bg-green-500 bg-opacity-20 flex items-center justify-center gap-2 text-green-400 text-sm font-medium border border-green-500 border-opacity-30">
              <Loader2 size={18} className="animate-spin" />
              Verifying payment on server...
            </div>
          )}

          {/* ── SECURITY NOTE ── */}
          <div className="flex items-center justify-center gap-1.5 mt-3 text-slate-500 text-xs">
            <Shield size={11} />
            <span>Secured by Razorpay · 256-bit SSL encryption</span>
          </div>

          {/* ── PAYMENT FLOW STEPS ── */}
          <div className="mt-4 pt-4 border-t border-white border-opacity-5">
            <p className="text-xs text-slate-500 text-center mb-2 font-medium">How it works</p>
            <div className="flex items-center justify-center gap-1 text-xs text-slate-600">
              <span className={`flex items-center gap-1 ${step === "plan" ? "text-primary" : "text-slate-500"}`}>
                <span className="w-4 h-4 rounded-full bg-primary bg-opacity-20 text-primary flex items-center justify-center font-bold text-xs">1</span>
                Click Pay
              </span>
              <span className="mx-1">→</span>
              <span className={`flex items-center gap-1 ${step === "processing" ? "text-primary" : "text-slate-500"}`}>
                <span className="w-4 h-4 rounded-full bg-primary bg-opacity-20 flex items-center justify-center font-bold text-xs">2</span>
                Checkout
              </span>
              <span className="mx-1">→</span>
              <span className={`flex items-center gap-1 ${step === "verifying" ? "text-green-400" : "text-slate-500"}`}>
                <span className="w-4 h-4 rounded-full bg-green-500 bg-opacity-20 flex items-center justify-center font-bold text-xs">3</span>
                Verify
              </span>
              <span className="mx-1">→</span>
              <span className="flex items-center gap-1 text-yellow-400">
                <Crown size={12} />
                Premium
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

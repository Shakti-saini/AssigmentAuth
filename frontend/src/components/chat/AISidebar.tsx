"use client";

import { X, Sparkles, FileText, Loader2, Crown, RefreshCw, Send } from "lucide-react";

interface Props {
  suggestions: string[];
  summary: string;
  loadingSuggestions: boolean;
  loadingSummary: boolean;
  aiError: string;
  isPremium: boolean;
  onSelectSuggestion: (text: string) => void;
  onSuggestReply: () => void;
  onSummarize: () => void;
  onClose: () => void;
}

export default function AISidebar({
  suggestions,
  summary,
  loadingSuggestions,
  loadingSummary,
  aiError,
  isPremium,
  onSelectSuggestion,
  onSuggestReply,
  onSummarize,
  onClose,
}: Props) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white border-opacity-5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary bg-opacity-20 flex items-center justify-center">
            <Sparkles size={14} className="text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white leading-none">Gemini AI</h3>
            <p className="text-xs text-slate-500 mt-0.5">Powered by Google</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white hover:bg-opacity-10 transition-all"
        >
          <X size={15} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* ── SUGGEST REPLY SECTION ── */}
        <div className="p-4 border-b border-white border-opacity-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-primary" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Reply Suggestions
              </span>
            </div>
            {/* Refresh button shown only when suggestions exist */}
            {suggestions.length > 0 && !loadingSuggestions && (
              <button
                onClick={onSuggestReply}
                className="p-1 rounded-lg text-slate-400 hover:text-primary hover:bg-primary hover:bg-opacity-10 transition-all"
                title="Refresh suggestions"
              >
                <RefreshCw size={13} />
              </button>
            )}
          </div>

          {loadingSuggestions ? (
            <div className="flex flex-col items-center gap-2 py-6 text-slate-400">
              <Loader2 size={20} className="animate-spin text-primary" />
              <span className="text-xs">Gemini is thinking...</span>
            </div>
          ) : suggestions.length > 0 ? (
            <div className="space-y-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => onSelectSuggestion(s)}
                  className="w-full text-left text-sm px-3 py-2.5 rounded-xl bg-primary bg-opacity-10 hover:bg-opacity-20 text-slate-200 border border-primary border-opacity-20 hover:border-opacity-50 transition-all leading-snug group"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-primary text-xs font-bold mt-0.5 flex-shrink-0">
                      {i + 1}.
                    </span>
                    <span className="flex-1">{s}</span>
                    <Send
                      size={12}
                      className="text-primary opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5"
                    />
                  </div>
                </button>
              ))}
              <p className="text-xs text-slate-600 text-center pt-1">
                Click any suggestion to send it
              </p>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-slate-500 mb-3">
                Get AI-powered reply ideas based on the conversation context
              </p>
              <button
                onClick={onSuggestReply}
                className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-primary bg-opacity-20 hover:bg-opacity-30 text-primary text-sm font-medium transition-all"
              >
                <Sparkles size={14} />
                Suggest a Reply
              </button>
            </div>
          )}
        </div>

        {/* ── SUMMARIZE SECTION ── */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={13} className="text-yellow-400" />
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Chat Summary
            </span>
            <span className="text-xs bg-yellow-400 bg-opacity-20 text-yellow-400 px-1.5 py-0.5 rounded-full font-medium">
              Premium
            </span>
          </div>

          {!isPremium ? (
            /* Non-premium — locked state */
            <div className="rounded-xl border border-yellow-400 border-opacity-20 bg-yellow-400 bg-opacity-5 p-4 text-center">
              <Crown size={24} className="text-yellow-400 mx-auto mb-2" />
              <p className="text-xs text-slate-400 mb-3">
                Upgrade to Premium to summarize the entire chat with Gemini AI
              </p>
              <button
                onClick={onSummarize} /* triggers payment modal from parent */
                className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-yellow-400 bg-opacity-20 hover:bg-opacity-30 text-yellow-400 text-sm font-medium transition-all"
              >
                <Crown size={14} />
                Unlock — ₹499
              </button>
            </div>
          ) : loadingSummary ? (
            <div className="flex flex-col items-center gap-2 py-6 text-slate-400">
              <Loader2 size={20} className="animate-spin text-yellow-400" />
              <span className="text-xs">Summarizing conversation...</span>
            </div>
          ) : summary ? (
            <div>
              <div className="bg-surface-3 rounded-xl p-3 border border-yellow-400 border-opacity-15">
                <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                  {summary}
                </p>
              </div>
              <button
                onClick={onSummarize}
                className="flex items-center gap-2 mt-2 mx-auto px-3 py-1.5 rounded-lg text-slate-400 hover:text-yellow-400 text-xs transition-all"
              >
                <RefreshCw size={12} />
                Refresh Summary
              </button>
            </div>
          ) : (
            /* Premium but no summary yet */
            <div className="text-center py-4">
              <p className="text-xs text-slate-500 mb-3">
                Summarize the entire conversation into key bullet points
              </p>
              <button
                onClick={onSummarize}
                className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-yellow-400 bg-opacity-20 hover:bg-opacity-30 text-yellow-400 text-sm font-medium transition-all"
              >
                <FileText size={14} />
                Summarize Chat
              </button>
            </div>
          )}
        </div>

        {/* Error state */}
        {aiError && (
          <div className="mx-4 mb-4 px-3 py-2 rounded-xl bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20">
            <p className="text-xs text-red-400">{aiError}</p>
          </div>
        )}
      </div>
    </div>
  );
}

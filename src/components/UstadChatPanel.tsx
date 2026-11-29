import React, { useState } from 'react';
import { Loader2, MessageSquare, Send, X } from 'lucide-react';
import { QUICK_CHAT_CHIPS } from '../data/presets';
import { ChatMessage, UstadProfile } from '../types';

interface UstadChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  ustad: UstadProfile;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onSendMessage: (text: string) => void;
}

export const UstadChatPanel: React.FC<UstadChatPanelProps> = ({
  isOpen,
  onClose,
  ustad,
  messages,
  isSending,
  error,
  onSendMessage,
}) => {
  const [draft, setDraft] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Direct chat with ${ustad.name}`}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-semibold text-sm flex items-center justify-center shrink-0">
              {ustad.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">{ustad.name}</h3>
              <p className="text-xs text-slate-500 truncate">
                Direct Roman Urdu / English Chat · {ustad.bikePlate}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-slate-50">
          {messages.map((msg) => {
            const isCustomer = msg.sender === 'customer';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isCustomer
                      ? 'bg-blue-700 text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[11px] font-mono text-slate-400">
                  {isCustomer ? 'You' : ustad.name.split(' ')[0]} · {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>{ustad.name.split(' ')[0]} is replying...</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* 1-Tap Roman Urdu Quick Chips */}
        <div className="px-5 pt-3 pb-2 border-t border-slate-100 bg-white">
          <p className="text-[11px] font-medium text-slate-500 mb-2 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            1-Tap Roman Urdu Quick Messages
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_CHAT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isSending}
                onClick={() => onSendMessage(chip)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors disabled:opacity-50 cursor-pointer text-left"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="px-5 py-3.5 border-t border-slate-200 bg-white flex items-center gap-2.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message in Roman Urdu or English..."
            className="flex-1 min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          <button
            type="submit"
            disabled={!draft.trim() || isSending}
            aria-label="Send message"
            className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-blue-800 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

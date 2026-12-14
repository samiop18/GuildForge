import React, { useState } from 'react';
import { Button } from '../common/Button';
import { ArrowRightIcon } from '../common/Icons';

export function ChatWindow({ conversation, onSendMessage, onBackMobile }) {
  const [draft, setDraft] = useState('');

  if (!conversation) {
    return (
      <div className="h-full bg-[#101812] border border-white/10 rounded-2xl flex flex-col items-center justify-center p-8 text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#151E17] border border-[#C6F45B]/30 flex items-center justify-center font-mono text-[#C6F45B]">
          GF
        </div>
        <h3 className="text-base font-medium text-[#F5F7F2]">Select a conversation</h3>
        <p className="text-xs text-[#A1AAA1] max-w-xs">
          Choose a squad channel or direct message on the left to view simulated message history.
        </p>
      </div>
    );
  }

  function submitMessage() {
    if (!draft.trim()) return;
    onSendMessage(conversation.id, draft);
    setDraft('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#101812] border border-white/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-[#0B100D]/60">
        <div className="flex items-center gap-3 min-w-0">
          {onBackMobile && (
            <button
              type="button"
              onClick={onBackMobile}
              className="lg:hidden text-xs text-[#C6F45B] pr-1 cursor-pointer"
            >
              ← Back
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 flex items-center justify-center text-xs font-mono text-[#C6F45B] shrink-0">
            {conversation.initials}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-[#F5F7F2] truncate">{conversation.name}</h3>
            <p className="text-[11px] text-[#68736A] truncate">{conversation.subtitle}</p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#A1AAA1] shrink-0">
          Demo Simulation
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
        {conversation.messages.length === 0 ? (
          <div className="text-center text-xs text-[#68736A] py-12">
            No messages yet. Say hello to start this simulated conversation.
          </div>
        ) : (
          conversation.messages.map((msg) => {
            const isMe = msg.senderId === 'dev-me';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-[10px] text-[#68736A] mb-1 px-1">
                  <span className={isMe ? 'text-[#C6F45B]' : 'text-[#A1AAA1]'}>
                    {msg.senderName}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    isMe
                      ? 'bg-[#C6F45B] text-[#050907] font-medium rounded-br-xs'
                      : 'bg-[#151E17] border border-white/10 text-[#F5F7F2] rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitMessage();
        }}
        className="p-3.5 border-t border-white/10 bg-[#0B100D]/60 flex items-end gap-2.5"
      >
        <textarea
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message... (Enter to send, Shift+Enter for newline)"
          aria-label="Message input"
          className="flex-1 rounded-xl bg-[#050907] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none resize-none"
        />
        <Button type="submit" variant="primary" size="md" disabled={!draft.trim()}>
          <span className="hidden sm:inline">Send</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}

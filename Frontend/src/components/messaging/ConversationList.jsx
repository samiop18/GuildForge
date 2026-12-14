import React from 'react';
import { SearchIcon } from '../common/Icons';
import { Button } from '../common/Button';

export function ConversationList({
  conversations,
  activeId,
  onSelect,
  search,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  onNewConversation,
}) {
  return (
    <div className="flex flex-col h-full bg-[#101812] border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[#F5F7F2]">Conversations</h2>
          <Button variant="outlineLime" size="sm" onClick={onNewConversation}>
            + New
          </Button>
        </div>

        <div className="relative">
          <SearchIcon className="w-3.5 h-3.5 text-[#68736A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search chats..."
            aria-label="Search conversations"
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-8 pr-3 py-1.5 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 bg-[#0B100D] p-1 rounded-xl border border-white/10">
          {[
            { id: 'all', label: 'All' },
            { id: 'dm', label: 'Direct' },
            { id: 'squad', label: 'Squads' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterTypeChange(tab.id)}
              className={`flex-1 py-1 rounded-lg text-[11px] cursor-pointer transition-colors ${
                filterType === tab.id
                  ? 'bg-[#151E17] text-[#C6F45B] font-medium'
                  : 'text-[#A1AAA1] hover:text-[#F5F7F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="p-4 text-center text-xs text-[#68736A]">No conversations found.</div>
        ) : (
          conversations.map((conv) => {
            const lastMsg = conv.messages[conv.messages.length - 1];
            const isActive = conv.id === activeId;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv.id)}
                className={`w-full text-left rounded-xl p-3 flex items-start gap-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#151E17] border border-[#C6F45B]/35'
                    : 'hover:bg-white/[0.03] border border-transparent'
                }`}
              >
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-[#0B100D] border border-white/15 flex items-center justify-center text-xs font-mono text-[#C6F45B]">
                    {conv.initials}
                  </div>
                  {conv.online && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#C6F45B] ring-2 ring-[#101812]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#F5F7F2] truncate">{conv.name}</span>
                    <span className="text-[10px] font-mono text-[#68736A] shrink-0">
                      {lastMsg?.timestamp || ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-[#A1AAA1] truncate">
                      {lastMsg ? lastMsg.text : 'No messages yet'}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#C6F45B] text-[#050907] text-[10px] font-mono font-medium shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

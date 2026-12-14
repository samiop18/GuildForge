import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { ConversationList } from '../components/messaging/ConversationList';
import { ChatWindow } from '../components/messaging/ChatWindow';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';

export function MessagesPage() {
  const {
    userProfile,
    developers,
    conversations,
    sendMessage,
    markConversationRead,
    startConversation,
  } = useGuildForge();

  const [activeId, setActiveId] = useState(conversations[0]?.id || null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [selectedDevId, setSelectedDevId] = useState(developers[0]?.id || '');

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filterType !== 'all' && c.type !== filterType) return false;
      if (q && !`${c.name} ${c.subtitle}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [conversations, filterType, search]);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  const participants = useMemo(() => {
    if (!activeConversation) return [];
    return activeConversation.participantIds
      .map((id) => (id === 'dev-me' ? userProfile : developers.find((d) => d.id === id)))
      .filter(Boolean);
  }, [activeConversation, userProfile, developers]);

  function handleSelectConversation(id) {
    setActiveId(id);
    markConversationRead(id);
    setMobileShowChat(true);
  }

  function handleStartNewChat(e) {
    e.preventDefault();
    const dev = developers.find((d) => d.id === selectedDevId);
    if (!dev) return;
    const convId = startConversation(dev);
    setActiveId(convId);
    setMobileShowChat(true);
    setNewChatOpen(false);
  }

  return (
    <AppLayout pageTitle="Messages">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-2xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Team <span className="text-[#C6F45B]">Messaging</span>
            </h2>
            <p className="text-xs text-[#A1AAA1]">
              Frontend simulation for squad channels and direct developer conversations.
            </p>
          </div>
          <Badge tone="neutral">Local Demo Persistence</Badge>
        </div>

        {/* 3-Part Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-220px)] min-h-[520px]">
          {/* Left: Conversation List */}
          <div className={`lg:col-span-3 h-full ${mobileShowChat ? 'hidden lg:block' : 'block'}`}>
            <ConversationList
              conversations={filteredConversations}
              activeId={activeId}
              onSelect={handleSelectConversation}
              search={search}
              onSearchChange={setSearch}
              filterType={filterType}
              onFilterTypeChange={setFilterType}
              onNewConversation={() => setNewChatOpen(true)}
            />
          </div>

          {/* Center: Active Chat */}
          <div className={`lg:col-span-6 h-full ${mobileShowChat ? 'block' : 'hidden lg:block'}`}>
            <ChatWindow
              conversation={activeConversation}
              onSendMessage={sendMessage}
              onBackMobile={() => setMobileShowChat(false)}
            />
          </div>

          {/* Right: Conversation Details */}
          <aside className="hidden lg:flex lg:col-span-3 h-full bg-[#101812] border border-white/10 rounded-2xl p-4 flex-col justify-between overflow-y-auto">
            {activeConversation ? (
              <div className="space-y-4">
                <div className="pb-3 border-b border-white/10">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                    {activeConversation.type === 'squad' ? 'Squad Channel' : 'Direct Message'}
                  </div>
                  <h3 className="text-base font-medium text-[#F5F7F2] mt-1">
                    {activeConversation.name}
                  </h3>
                  <p className="text-xs text-[#68736A] mt-0.5">{activeConversation.subtitle}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs text-[#A1AAA1]">
                    Participants ({participants.length})
                  </div>
                  {participants.map((p) => (
                    <Link
                      key={p.id}
                      to={`/profile/${p.username}`}
                      className="rounded-xl bg-[#0B100D] border border-white/10 hover:border-[#C6F45B]/35 p-2.5 flex items-center gap-2.5 transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#151E17] border border-[#C6F45B]/30 flex items-center justify-center text-[11px] font-mono text-[#C6F45B] shrink-0">
                        {p.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#F5F7F2] truncate">
                          {p.fullName}
                        </div>
                        <div className="text-[10px] text-[#68736A] truncate">
                          {p.primarySpecialization}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#68736A]">No conversation selected.</div>
            )}

            <div className="pt-4 border-t border-white/10 text-[11px] text-[#68736A]">
              Simulated chat history. Real-time WebSocket delivery will be added in backend
              integration.
            </div>
          </aside>
        </div>
      </div>

      {/* New Conversation Modal */}
      <Modal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        title="Start New Conversation"
        subtitle="Open a simulated direct message with a developer."
      >
        <form onSubmit={handleStartNewChat} className="space-y-4">
          <div>
            <label htmlFor="new-chat-dev" className="block text-xs text-[#A1AAA1] mb-1.5">
              Select Developer
            </label>
            <select
              id="new-chat-dev"
              value={selectedDevId}
              onChange={(e) => setSelectedDevId(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              {developers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName} (@{d.username})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setNewChatOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Start Chat
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

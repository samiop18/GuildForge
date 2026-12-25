import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MenuIcon,
  SearchIcon,
  BellIcon,
  UserIcon,
  SparkIcon,
  SidebarNavIcon,
  LogoutIcon,
} from '../common/Icons';
import { UserAvatar } from '../common/UserAvatar';
import { useGuildForge } from '../../context/GuildForgeContext';

export function TopNav({ pageTitle, searchQuery, onSearchChange, onOpenMobile }) {
  const navigate = useNavigate();
  const {
    userProfile,
    logoutUser,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    refreshInvitations,
  } = useGuildForge();

  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-gradient-to-b from-[#263602]/80 via-[#0F0F0F]/80 to-[#263602]/80 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Breadcrumb/Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-white/5 cursor-pointer"
          aria-label="Open navigation drawer"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm truncate">
          <span className="hidden sm:inline text-[#68736A]">GuildForge</span>
          <span className="hidden sm:inline text-[#68736A]">/</span>
          <h1 className="font-medium text-[#F5F7F2] truncate">{pageTitle}</h1>
        </div>
      </div>

      {/* Right: Search + Notifications + User Menu */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden sm:block w-52 md:w-68">
          <SearchIcon className="w-4 h-4 text-[#68736A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search squads, skills, builders..."
            aria-label="Search squads, skills, or developers"
            className="w-full rounded-xl bg-[#101812] border border-white/10 pl-9 pr-3 py-1.5 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
          />
        </div>

        {/* Notifications (Actual Squad Invitations) */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              if (next) void refreshInvitations();
            }}
            className="relative p-2 rounded-xl bg-[#101812] border border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2] hover:border-white/20 transition-colors cursor-pointer"
            aria-label={`Invitations (${unreadNotificationCount} unread)`}
            aria-expanded={notifOpen}
          >
            <BellIcon className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C6F45B] text-[#050907] text-[10px] font-mono font-semibold flex items-center justify-center">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 rounded-2xl bg-[#0B100D] border border-white/10 shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-white/10">
                <span className="text-xs font-medium text-[#F5F7F2]">
                  Requests &amp; Invites ({unreadNotificationCount} pending)
                </span>
                <Link
                  to="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] font-mono text-[#C6F45B] hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="rounded-xl bg-[#101812] border border-white/5 p-3 text-xs text-[#A1AAA1] text-center">
                    No invitations or join requests right now.
                  </div>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id);
                        setNotifOpen(false);
                        navigate('/notifications');
                      }}
                      className={`w-full text-left rounded-xl p-2.5 border text-xs transition-colors cursor-pointer ${
                        item.status === 'pending' && !item.read
                          ? 'bg-[#151E17] border-[#C6F45B]/30'
                          : 'bg-[#101812] border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#F5F7F2] font-medium truncate">{item.title}</span>
                        {item.status === 'pending' && !item.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B] shrink-0" />
                        )}
                      </div>
                      <div className="text-[#A1AAA1] mt-1 truncate">{item.description}</div>
                      <div className="flex items-center justify-between text-[11px] text-[#68736A] mt-1">
                        <span>{item.timestamp}</span>
                        <span className="capitalize font-mono text-[#C6F45B]">{item.status}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar + Dropdown Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            className="rounded-xl hover:ring-1 hover:ring-[#C6F45B]/60 shrink-0 transition-all cursor-pointer"
            aria-label="User menu"
            aria-expanded={userMenuOpen}
            title={`${userProfile.fullName} (@${userProfile.username})`}
          >
            <UserAvatar
              src={userProfile.avatar}
              initials={userProfile.initials}
              alt={`${userProfile.fullName} avatar`}
              className="w-9 h-9 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 hover:border-[#C6F45B]"
              textClassName="text-xs font-mono font-medium text-[#C6F45B]"
            />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-[#0B100D] border border-white/12 shadow-2xl p-2.5 z-50 text-xs space-y-1.5">
              <div className="px-2.5 py-2.5 rounded-xl bg-[#101812] border border-white/10 flex items-center gap-2.5">
                <UserAvatar
                  src={userProfile.avatar}
                  initials={userProfile.initials}
                  alt={`${userProfile.fullName} avatar`}
                  className="w-9 h-9 rounded-lg bg-[#151E17] border border-[#C6F45B]/35 shrink-0"
                  textClassName="text-xs font-mono font-medium text-[#C6F45B]"
                />
                <div className="min-w-0">
                  <div className="font-medium text-[#F5F7F2] truncate">{userProfile.fullName}</div>
                  <div className="text-[11px] text-[#68736A] font-mono truncate">
                    @{userProfile.username}
                  </div>
                </div>
              </div>

              <div className="space-y-0.5 pt-0.5">
                <Link
                  to="/profile"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17] transition-colors"
                >
                  <UserIcon className="w-4 h-4 text-[#C6F45B]" />
                  <span>My Profile</span>
                </Link>
                <Link
                  to="/profile/skills"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17] transition-colors"
                >
                  <SparkIcon className="w-4 h-4 text-[#C6F45B]" />
                  <span>Skill Matrix</span>
                </Link>
                <Link
                  to="/squads"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17] transition-colors"
                >
                  <SidebarNavIcon name="squads" className="w-4 h-4 text-[#C6F45B]" />
                  <span>My Squads</span>
                </Link>
              </div>

              <div className="border-t border-white/10 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    setUserMenuOpen(false);
                    await logoutUser();
                    navigate('/login', { replace: true });
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 bg-red-500/12 border border-red-500/35 text-red-300 font-medium hover:bg-red-500/20 hover:border-red-400/50 transition-colors cursor-pointer"
                >
                  <span>Log Out</span>
                  <LogoutIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import React, { useLayoutEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { SidebarNavIcon, CloseIcon } from '../common/Icons';
import { UserAvatar } from '../common/UserAvatar';
import { useGuildForge } from '../../context/GuildForgeContext';

const APP_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/squads', label: 'My Squads', icon: 'squads' },
  { to: '/discovery', label: 'Discovery', icon: 'discovery' },
  { to: '/messages', label: 'Messages', icon: 'messages' },
  { to: '/workspace', label: 'Workspace', icon: 'workspace' },
  { to: '/hackathons', label: 'Hackathons', icon: 'hackathons' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

function SidebarPanel({
  isMobile,
  collapsed,
  onCloseMobile,
  userProfile,
  unreadMessageCount,
}) {
  const { pathname } = useLocation();
  const isShrunk = collapsed && !isMobile;

  const pillRef = useRef(null);
  const itemRefs = useRef([]);
  const hasPositionedRef = useRef(false);

  const activeIndex = APP_NAV_ITEMS.findIndex(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`)
  );

  useLayoutEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;

    if (activeIndex < 0) {
      pill.style.opacity = '0';
      return;
    }

    const targetEl = itemRefs.current[activeIndex];
    if (!targetEl) return;

    const endTop = targetEl.offsetTop;
    const height = targetEl.offsetHeight;

    pill.style.height = `${height}px`;
    pill.style.opacity = '1';

    if (!hasPositionedRef.current) {
      pill.style.transition = 'none';
      pill.style.transform = `translate3d(0, ${endTop}px, 0)`;
      hasPositionedRef.current = true;
    } else {
      pill.style.transition =
        'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), height 250ms ease, opacity 220ms ease';
      pill.style.transform = `translate3d(0, ${endTop}px, 0)`;
    }
  }, [activeIndex]);

  return (
    <div className="flex flex-col h-full bg-gradient-to-r from-[#263602]/80 via-[#0F0F0F]/80 to-[#263602]/80 border-r border-white/10 overflow-hidden">
      {/* Header */}
      <div
        className={`h-16 flex items-center border-b border-white/10 shrink-0 transition-all duration-300 ${
          isShrunk ? 'px-3 justify-center' : 'px-4 justify-between'
        }`}
      >
        <div className="min-w-0 flex items-center">
          <Logo to="/dashboard" size="md" showWordmark={!isShrunk} />
        </div>

        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-white/5 cursor-pointer shrink-0"
            aria-label="Close sidebar"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation with Sliding Active Pill */}
      <nav
        className="relative flex-1 px-3 py-4 space-y-1.5 overflow-y-auto overflow-x-hidden"
        aria-label="Application sidebar"
      >
        {/* Sliding active indicator */}
        <div
          ref={pillRef}
          aria-hidden="true"
          style={{ opacity: 0, top: 0 }}
          className="pointer-events-none absolute left-3 right-3 rounded-xl bg-[#C6F45B]/14 border border-[#C6F45B]/35 shadow-[0_0_20px_-6px_rgba(198,244,91,0.35)] z-0"
        >
          <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-full bg-[#C6F45B] shadow-[0_0_8px_rgba(198,244,91,0.75)]" />
        </div>

        {APP_NAV_ITEMS.map((item, index) => (
          <NavLink
            key={item.to}
            to={item.to}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            onClick={() => isMobile && onCloseMobile()}
            className={({ isActive }) =>
              `group relative z-10 flex items-center px-3.5 py-2.5 rounded-xl text-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] border border-transparent ${
                isActive
                  ? 'text-[#C6F45B] font-medium'
                  : 'text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-white/[0.04]'
              } ${isShrunk ? 'gap-0' : 'gap-3.5'}`
            }
            title={isShrunk ? item.label : undefined}
          >
            {({ isActive }) => (
              <>
                <span className="relative shrink-0 flex items-center justify-center">
                  <SidebarNavIcon
                    name={item.icon}
                    className={`w-5 h-5 transition-colors duration-200 ${
                      isActive
                        ? 'text-[#C6F45B]'
                        : 'text-[#68736A] group-hover:text-[#F5F7F2]'
                    }`}
                  />
                  {isShrunk && item.to === '/messages' && unreadMessageCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#C6F45B]" />
                  )}
                </span>

                <span
                  className={`truncate whitespace-nowrap overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isShrunk ? 'max-w-0 opacity-0 flex-none' : 'max-w-[160px] opacity-100 flex-1'
                  }`}
                >
                  {item.label}
                </span>

                {item.to === '/messages' && unreadMessageCount > 0 && (
                  <span
                    className={`rounded-full bg-[#C6F45B] text-[#050907] text-[10px] font-mono font-semibold overflow-hidden transition-all duration-300 ${
                      isShrunk ? 'max-w-0 px-0 py-0 opacity-0' : 'px-1.5 py-0.5 opacity-100'
                    }`}
                  >
                    {unreadMessageCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom User Profile */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <Link
          to="/profile"
          onClick={() => isMobile && onCloseMobile()}
          className={`flex items-center rounded-xl bg-[#101812] border border-white/10 hover:border-[#C6F45B]/40 transition-all duration-300 p-2.5 ${
            isShrunk ? 'gap-0 justify-center' : 'gap-3'
          }`}
        >
          <div className="relative shrink-0">
            <UserAvatar
              src={userProfile.avatar}
              initials={userProfile.initials}
              alt={`${userProfile.fullName} avatar`}
              className="w-9 h-9 rounded-lg bg-[#151E17] border border-[#C6F45B]/35"
              textClassName="text-xs font-mono font-medium text-[#C6F45B]"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#C6F45B] ring-2 ring-[#101812]"
              title={userProfile.availability}
            />
          </div>

          <div
            className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isShrunk ? 'max-w-0 opacity-0 flex-none' : 'max-w-[160px] opacity-100 flex-1'
            }`}
          >
            <div className="text-sm font-medium text-[#F5F7F2] truncate">
              {userProfile.fullName}
            </div>
            <div className="text-[11px] text-[#C6F45B] truncate">
              {userProfile.availability}
            </div>
          </div>
        </Link>

        <div
          className={`overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isShrunk ? 'max-h-0 opacity-0 mt-0' : 'max-h-8 opacity-100 mt-2'
          }`}
        >
          <div className="flex items-center justify-between px-1 text-[11px] text-[#68736A] whitespace-nowrap">
            <Link
              to="/profile/skills"
              onClick={() => isMobile && onCloseMobile()}
              className="hover:text-[#C6F45B] transition-colors"
            >
              Skill Matrix
            </Link>
            <Link to="/" className="hover:text-[#A1AAA1] transition-colors">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { userProfile, unreadMessageCount } = useGuildForge();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block relative z-40 shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen relative">
          <SidebarPanel
            isMobile={false}
            collapsed={collapsed}
            onCloseMobile={onCloseMobile}
            userProfile={userProfile}
            unreadMessageCount={unreadMessageCount}
          />
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex items-center justify-center w-7 h-11 rounded-full bg-[#0B100D]/95 backdrop-blur-md border border-[#C6F45B]/35 hover:border-[#C6F45B] hover:bg-[#151E17] text-[#C6F45B] shadow-[0_0_20px_-4px_rgba(198,244,91,0.3)] hover:shadow-[0_0_24px_-2px_rgba(198,244,91,0.55)] absolute -right-3.5 top-1/2 -translate-y-1/2 z-50 transition-all duration-200 cursor-pointer group"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className={`w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                collapsed ? 'rotate-180' : 'rotate-0'
              }`}
              aria-hidden="true"
            >
              <path
                d="M5.5 6.5V17.5"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M12.5 7.5L8.5 12L12.5 16.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M17.5 7.5L13.5 12L17.5 16.5"
                stroke="currentColor"
                strokeOpacity="0.65"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarPanel
              isMobile={true}
              collapsed={collapsed}
              onCloseMobile={onCloseMobile}
              userProfile={userProfile}
              unreadMessageCount={unreadMessageCount}
            />
          </div>
        </div>
      )}
    </>
  );
}

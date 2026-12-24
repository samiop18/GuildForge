import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';
import { UserAvatar } from '../common/UserAvatar';
import { OrbitSpinner } from '../common/Loaders';
import {
  ChevronDownIcon,
  MenuIcon,
  CloseIcon,
  UserIcon,
  SidebarNavIcon,
  LogoutIcon,
} from '../common/Icons';
import { SOLUTIONS_MENU } from '../../data/mockData';
import { useGuildForge } from '../../context/GuildForgeContext';

export function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, authLoading, userProfile, logoutUser } = useGuildForge();

  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(true);
  const dropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setSolutionsOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSolutionsOpen(false);
        setProfileMenuOpen(false);
        setMobileOpen(false);
      }
    }
    function handleResize() {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  async function handleLogout() {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await logoutUser();
    navigate('/', { replace: true });
  }

  return (
    <header
      style={{ boxShadow: '0 4px 30px #1d2903' }}
      className="sticky top-0 z-50 w-full bg-linear-to-r from-[#263602]/80 via-[#0F0F0F]/85 to-[#263602]/80 backdrop-blur-md border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand */}
        <Logo to="/" size="md" className="shrink-0" />

        {/* Center: Tablet Landscape / Desktop Navigation */}
        <nav
          className="hidden md:flex items-center md:gap-5 lg:gap-7 text-sm text-[#A1AAA1]"
          aria-label="Main navigation"
        >
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setSolutionsOpen((prev) => !prev)}
              aria-expanded={solutionsOpen}
              className="inline-flex items-center gap-1.5 py-1.5 text-sm whitespace-nowrap text-[#A1AAA1] hover:text-[#F5F7F2] transition-colors cursor-pointer"
            >
              <span>Solutions</span>
              <ChevronDownIcon
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  solutionsOpen ? 'rotate-180 text-[#C6F45B]' : ''
                }`}
              />
            </button>

            {solutionsOpen && (
              <div
                className="absolute left-0 mt-3 w-72 rounded-xl bg-[#0B100D] border border-white/10 shadow-2xl p-2 z-50"
                role="menu"
              >
                {SOLUTIONS_MENU.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    onClick={() => setSolutionsOpen(false)}
                    role="menuitem"
                    className="block rounded-lg px-3.5 py-2.5 hover:bg-[#151E17] transition-colors group"
                  >
                    <div className="text-sm font-medium text-[#F5F7F2] group-hover:text-[#C6F45B] transition-colors">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#68736A] mt-0.5">{item.description}</div>
                  </a>
                ))}
              </div>
            )}
          </div>

          <a
            href="#how-it-works"
            className="whitespace-nowrap hover:text-[#F5F7F2] transition-colors"
          >
            How It Works
          </a>
          <a
            href="#skill-matrix"
            className="whitespace-nowrap hover:text-[#F5F7F2] transition-colors"
          >
            Discover
          </a>
          <a
            href="#about"
            className="whitespace-nowrap hover:text-[#F5F7F2] transition-colors"
          >
            About Us
          </a>
        </nav>

        {/* Right: Auth Actions or Authenticated Profile Icon */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0">
          {authLoading ? (
            <div className="px-3 py-1.5 flex items-center" aria-label="Authenticating">
              <OrbitSpinner size="xs" tone="lime" />
            </div>
          ) : isAuthenticated ? (
            <>
              <Button variant="outlineLime" size="sm" to="/dashboard">
                Dashboard
              </Button>
              <div className="relative" ref={profileDropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="rounded-xl hover:ring-1 hover:ring-[#C6F45B]/60 transition-all cursor-pointer flex items-center"
                  aria-label="Open profile menu"
                  aria-expanded={profileMenuOpen}
                  title={`${userProfile.fullName} (@${userProfile.username})`}
                >
                  <UserAvatar
                    src={userProfile.avatar}
                    initials={userProfile.initials}
                    alt={`${userProfile.fullName} avatar`}
                    className="w-9 h-9 rounded-xl bg-[#151E17] border border-[#C6F45B]/45 hover:border-[#C6F45B]"
                    textClassName="text-xs font-mono font-medium text-[#C6F45B]"
                  />
                </button>

                {profileMenuOpen && (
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
                        <div className="font-medium text-[#F5F7F2] truncate">
                          {userProfile.fullName}
                        </div>
                        <div className="text-[11px] text-[#68736A] font-mono truncate">
                          @{userProfile.username}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-0.5 pt-0.5">
                      <Link
                        to="/dashboard"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17] transition-colors"
                      >
                        <SidebarNavIcon name="dashboard" className="w-4 h-4 text-[#C6F45B]" />
                        <span>Dashboard</span>
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17] transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-[#C6F45B]" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to="/squads"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17] transition-colors"
                      >
                        <SidebarNavIcon name="squads" className="w-4 h-4 text-[#C6F45B]" />
                        <span>My Squads</span>
                      </Link>
                    </div>

                    <div className="border-t border-white/10 pt-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 bg-red-500/12 border border-red-500/35 text-red-300 font-medium hover:bg-red-500/20 hover:border-red-400/50 transition-colors cursor-pointer"
                      >
                        <span>Log Out</span>
                        <LogoutIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" to="/login">
                Log In
              </Button>
              <Button variant="primary" size="sm" to="/signup">
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile / Small Tablet Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2.5 -mr-1.5 rounded-lg text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-white/5 transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile / Small Tablet Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0B100D]/95 backdrop-blur-lg px-4 sm:px-6 py-5 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setMobileSolutionsOpen((prev) => !prev)}
              aria-expanded={mobileSolutionsOpen}
              className="w-full flex items-center justify-between px-2 py-2 text-xs uppercase tracking-wider text-[#68736A] hover:text-[#F5F7F2] cursor-pointer"
            >
              <span>Solutions</span>
              <ChevronDownIcon
                className={`w-3.5 h-3.5 transition-transform ${
                  mobileSolutionsOpen ? 'rotate-180 text-[#C6F45B]' : ''
                }`}
              />
            </button>

            {mobileSolutionsOpen && (
              <div className="space-y-1 pl-1">
                {SOLUTIONS_MENU.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17]"
                  >
                    <div className="text-[#F5F7F2] font-medium">{item.title}</div>
                    <div className="text-xs text-[#68736A] mt-0.5">{item.description}</div>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-white/10 pt-3 flex flex-col gap-1">
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17]"
            >
              How It Works
            </a>
            <a
              href="#skill-matrix"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17]"
            >
              Discover
            </a>
            <a
              href="#about"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-[#151E17]"
            >
              About Us
            </a>
          </div>

          <div className="border-t border-white/10 pt-4">
            {isAuthenticated ? (
              <div className="space-y-3">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl bg-[#101812] border border-white/10 p-3"
                >
                  <UserAvatar
                    src={userProfile.avatar}
                    initials={userProfile.initials}
                    alt={`${userProfile.fullName} avatar`}
                    className="w-10 h-10 rounded-xl bg-[#151E17] border border-[#C6F45B]/40"
                    textClassName="text-xs font-mono text-[#C6F45B]"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#F5F7F2] truncate">
                      {userProfile.fullName}
                    </div>
                    <div className="text-xs font-mono text-[#68736A] truncate">
                      @{userProfile.username}
                    </div>
                  </div>
                </Link>

                <div className="flex flex-col xs:flex-row sm:flex-row gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1"
                  >
                    Open Dashboard
                  </Button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium bg-red-500/12 border border-red-500/35 text-red-300 hover:bg-red-500/20 cursor-pointer"
                  >
                    <LogoutIcon className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1"
                >
                  Log In
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';
import { ChevronDownIcon, MenuIcon, CloseIcon } from '../common/Icons';
import { SOLUTIONS_MENU } from '../../data/mockData';

export function Navbar() {
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(true);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setSolutionsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSolutionsOpen(false);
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

        {/* Right: Auth Actions */}
        <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
          <Button variant="ghost" size="sm" to="/login">
            Log In
          </Button>
          <Button variant="primary" size="sm" to="/signup">
            Sign Up
          </Button>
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

          <div className="border-t border-white/10 pt-4 flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-3">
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
        </div>
      )}
    </header>
  );
}

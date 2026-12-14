import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-[#050907]/95 py-12 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4">
            <Logo to="/" size="md" />
            <p className="text-sm text-[#A1AAA1] max-w-sm leading-relaxed">
              An AI-driven developer matchmaking and collaborative workspace platform built for
              forming balanced, high-velocity software squads.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="px-2.5 py-1 rounded-md bg-[#101812] border border-white/10 text-xs text-[#68736A]">
                GitHub (Placeholder)
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#101812] border border-white/10 text-xs text-[#68736A]">
                Discord (Placeholder)
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#101812] border border-white/10 text-xs text-[#68736A]">
                X / Social (Placeholder)
              </span>
            </div>
          </div>

          {/* Product */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#F5F7F2]">Product</h3>
            <ul className="space-y-2 text-sm text-[#A1AAA1]">
              <li>
                <a href="#how-it-works" className="hover:text-[#C6F45B] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#skill-matrix" className="hover:text-[#C6F45B] transition-colors">
                  Skill Matrix
                </a>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#C6F45B] transition-colors">
                  Dashboard Demo
                </Link>
              </li>
            </ul>
          </div>

          {/* Discover */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#F5F7F2]">Discover</h3>
            <ul className="space-y-2 text-sm text-[#A1AAA1]">
              <li>
                <Link to="/discovery/teams" className="hover:text-[#C6F45B] transition-colors">
                  Trending Squads
                </Link>
              </li>
              <li>
                <Link to="/discovery" className="hover:text-[#C6F45B] transition-colors">
                  Developer Matches
                </Link>
              </li>
              <li>
                <Link to="/hackathons" className="hover:text-[#C6F45B] transition-colors">
                  Hackathons
                </Link>
              </li>
            </ul>
          </div>

          {/* About */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#F5F7F2]">About</h3>
            <ul className="space-y-2 text-sm text-[#A1AAA1]">
              <li>
                <a href="#about" className="hover:text-[#C6F45B] transition-colors">
                  Mission
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#C6F45B] transition-colors">
                  Log In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#C6F45B] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-xs text-[#68736A]">
          <p>© {CURRENT_YEAR} GuildForge. Frontend Prototype.</p>
          <p>The Lime Forge Design System · Demonstration Interface</p>
        </div>
      </div>
    </footer>
  );
}

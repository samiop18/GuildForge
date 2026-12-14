import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import { Button } from '../components/common/Button';
import { ArrowRightIcon } from '../components/common/Icons';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#050907] text-[#F5F7F2] flex flex-col justify-between relative overflow-hidden">
      {/* Subtle radial glow & grid */}
      <div className="absolute inset-0 forge-grid-bg opacity-45 pointer-events-none" />
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(198, 244, 91, 0.1) 0%, rgba(5, 9, 7, 0) 68%)',
        }}
      />

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo to="/" size="md" />
        <Link
          to="/dashboard"
          className="text-xs sm:text-sm text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
        >
          Open Dashboard
        </Link>
      </header>

      {/* Main 404 Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-10 text-center">
        <div className="nf-stage flex items-center justify-center">
          <div className="main_wrapper">
            <div className="main">
              <div className="antenna">
                <div className="antenna_shadow" />
                <div className="a1" />
                <div className="a1d" />
                <div className="a2" />
                <div className="a2d" />
              </div>
              <div className="tv">
                <div className="cruve">
                  <svg
                    className="curve_svg"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 189.929 189.929"
                    aria-hidden="true"
                  >
                    <path d="M70.343,70.343c-30.554,30.553-44.806,72.7-39.102,115.635l-29.738,3.951C-5.442,137.659,11.917,86.34,49.129,49.13C86.34,11.918,137.664-5.445,189.928,1.502l-3.95,29.738C143.041,25.54,100.895,39.789,70.343,70.343z" />
                  </svg>
                </div>
                <div className="display_div">
                  <div className="screen_out">
                    <div className="screen_out1">
                      <div className="screen">
                        <span className="notfound_text">NOT FOUND</span>
                      </div>
                      <div className="screenM">
                        <span className="notfound_text">NOT FOUND</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="lines">
                  <div className="line1" />
                  <div className="line2" />
                  <div className="line3" />
                </div>
                <div className="buttons_div">
                  <div className="b1">
                    <div />
                  </div>
                  <div className="b2" />
                  <div className="speakers">
                    <div className="g1">
                      <div className="g11" />
                      <div className="g12" />
                      <div className="g13" />
                    </div>
                    <div className="g" />
                    <div className="g" />
                  </div>
                </div>
              </div>
              <div className="bottom">
                <div className="base1" />
                <div className="base2" />
                <div className="base3" />
              </div>
            </div>
            <div className="text_404" aria-hidden="true">
              <div className="text_4041">4</div>
              <div className="text_4042">0</div>
              <div className="text_4043">4</div>
            </div>
          </div>
        </div>

        <div className="max-w-md space-y-4 mt-2">
          <h1
            className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Signal Lost — <span className="text-[#C6F45B]">Page Not Found</span>
          </h1>
          <p className="text-sm text-[#A1AAA1] leading-relaxed">
            The route you requested isn&apos;t tuned to any active GuildForge workspace or squad.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Button variant="primary" size="md" to="/">
              <span>Back to Home</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Button>
            <Button variant="secondary" size="md" to="/dashboard">
              Go to Dashboard
            </Button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-[#68736A]">
        GuildForge — The Lime Forge Design System
      </footer>
    </div>
  );
}

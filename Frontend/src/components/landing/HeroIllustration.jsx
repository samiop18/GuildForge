import React from 'react';
import './HeroLoader.css';

function CenterOrbLoader() {
  return (
    <div className="hero-loader-wrapper">
      <div className="hero-loader">
        <svg width={100} height={100} viewBox="0 0 100 100">
          <defs>
            <mask id="clipping">
              <polygon points="0,0 100,0 100,100 0,100" fill="black" />
              <polygon points="25,25 75,25 50,75" fill="white" />
              <polygon points="50,25 75,75 25,75" fill="white" />
              <polygon points="35,35 65,35 50,65" fill="white" />
              <polygon points="35,35 65,35 50,65" fill="white" />
              <polygon points="35,35 65,35 50,65" fill="white" />
              <polygon points="35,35 65,35 50,65" fill="white" />
            </mask>
          </defs>
        </svg>
        <div className="box" />
      </div>
    </div>
  );
}

export function HeroIllustration() {
  return (
    <div
      className="relative w-full max-w-[540px] mx-auto aspect-square flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Ambient radial lime illumination */}
      <div
        className="absolute inset-6 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(198, 244, 91, 0.16) 0%, rgba(168, 216, 62, 0.05) 38%, transparent 70%)',
        }}
      />

      {/* Main 3D-depth geometric SVG composition */}
      <svg
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
      >
        <defs>
          <radialGradient id="limeSphereGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#E6FF9E" />
            <stop offset="45%" stopColor="#C6F45B" />
            <stop offset="100%" stopColor="#5D8219" />
          </radialGradient>

          <linearGradient id="glassPlatform" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(16,24,18,0.65)" />
          </linearGradient>

          <linearGradient id="limeStrokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C6F45B" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F5F7F2" stopOpacity="0.25" />
          </linearGradient>

          <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Subtle orbital rings */}
        <ellipse
          cx="250"
          cy="255"
          rx="185"
          ry="72"
          transform="rotate(-14 250 255)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <ellipse
          cx="250"
          cy="255"
          rx="145"
          ry="54"
          transform="rotate(18 250 255)"
          stroke="rgba(198,244,91,0.18)"
          strokeWidth="1"
        />

        {/* Lower base isometric platform */}
        <g opacity="0.9">
          <path
            d="M250 315L388 250L250 185L112 250L250 315Z"
            fill="url(#glassPlatform)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.2"
          />
          <path
            d="M112 250V264L250 329L388 264V250"
            fill="rgba(11,16,13,0.75)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.1"
          />
          {/* Inner grid lines on lower platform */}
          <path
            d="M181 217.5L319 282.5M319 217.5L181 282.5"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
          />
        </g>

        {/* Dotted connecting paths between developer nodes */}
        <path
          d="M138 175 C175 140, 210 155, 250 198"
          stroke="#C6F45B"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeDasharray="4 5"
        />
        <path
          d="M362 165 C330 140, 290 155, 250 198"
          stroke="#F5F7F2"
          strokeOpacity="0.45"
          strokeWidth="1.3"
          strokeDasharray="4 5"
        />
        <path
          d="M150 328 C185 305, 215 280, 250 248"
          stroke="#F5F7F2"
          strokeOpacity="0.4"
          strokeWidth="1.3"
          strokeDasharray="4 5"
        />
        <path
          d="M352 332 C315 310, 285 285, 250 248"
          stroke="#C6F45B"
          strokeOpacity="0.6"
          strokeWidth="1.4"
          strokeDasharray="4 5"
        />

        {/* Elevated central glassmorphic squad core */}
        <g className="animate-forge-float">
          <path
            d="M250 164L324 199L250 234L176 199L250 164Z"
            fill="rgba(21,30,23,0.82)"
            stroke="url(#limeStrokeGrad)"
            strokeWidth="1.4"
          />
          <path
            d="M176 199V213L250 248L324 213V199"
            fill="rgba(16,24,18,0.85)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.1"
          />
        </g>

        {/* Satellite Node 1: Top Left (Frontend / UI) */}
        <g className="animate-forge-float-delayed">
          <rect
            x="76"
            y="138"
            width="92"
            height="58"
            rx="10"
            fill="rgba(16,24,18,0.78)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.2"
          />
          <circle cx="96" cy="158" r="7" fill="url(#limeSphereGrad)" />
          <rect x="110" y="154" width="42" height="4" rx="2" fill="rgba(245,247,242,0.75)" />
          <rect x="110" y="163" width="28" height="3" rx="1.5" fill="rgba(161,170,161,0.5)" />
          <rect x="90" y="177" width="64" height="5" rx="2.5" fill="rgba(198,244,91,0.22)" />
          <rect x="90" y="177" width="48" height="5" rx="2.5" fill="#C6F45B" />
        </g>

        {/* Satellite Node 2: Top Right (AI/ML) */}
        <g className="animate-forge-float">
          <rect
            x="332"
            y="128"
            width="96"
            height="60"
            rx="10"
            fill="rgba(16,24,18,0.78)"
            stroke="rgba(198,244,91,0.35)"
            strokeWidth="1.2"
          />
          <circle cx="352" cy="148" r="7" fill="url(#limeSphereGrad)" />
          <rect x="366" y="144" width="44" height="4" rx="2" fill="rgba(245,247,242,0.8)" />
          <rect x="366" y="153" width="32" height="3" rx="1.5" fill="rgba(161,170,161,0.5)" />
          <rect x="346" y="168" width="66" height="5" rx="2.5" fill="rgba(255,255,255,0.1)" />
          <rect x="346" y="168" width="54" height="5" rx="2.5" fill="#C6F45B" />
        </g>

        {/* Satellite Node 3: Bottom Left (Backend) */}
        <g className="animate-forge-float">
          <rect
            x="84"
            y="314"
            width="98"
            height="58"
            rx="10"
            fill="rgba(16,24,18,0.78)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.2"
          />
          <circle cx="104" cy="334" r="6" fill="rgba(245,247,242,0.85)" />
          <rect x="118" y="330" width="46" height="4" rx="2" fill="rgba(245,247,242,0.75)" />
          <rect x="118" y="339" width="30" height="3" rx="1.5" fill="rgba(161,170,161,0.45)" />
          <rect x="98" y="353" width="68" height="5" rx="2.5" fill="rgba(255,255,255,0.1)" />
          <rect x="98" y="353" width="46" height="5" rx="2.5" fill="#A8D83E" />
        </g>

        {/* Satellite Node 4: Bottom Right (Synergy Match) */}
        <g className="animate-forge-float-delayed">
          <rect
            x="320"
            y="318"
            width="102"
            height="58"
            rx="10"
            fill="rgba(16,24,18,0.82)"
            stroke="rgba(198,244,91,0.4)"
            strokeWidth="1.2"
          />
          <circle cx="342" cy="347" r="11" fill="#C6F45B" fillOpacity="0.16" stroke="#C6F45B" strokeWidth="1.2" />
          <circle cx="342" cy="347" r="4" fill="#C6F45B" />
          <rect x="362" y="337" width="44" height="4" rx="2" fill="#F5F7F2" />
          <rect x="362" y="347" width="34" height="4" rx="2" fill="#C6F45B" />
          <rect x="362" y="356" width="26" height="3" rx="1.5" fill="rgba(161,170,161,0.5)" />
        </g>

        {/* Floating accent lime spheres */}
        <circle cx="204" cy="126" r="5" fill="#C6F45B" className="animate-forge-pulse" />
        <circle cx="396" cy="248" r="4" fill="#C6F45B" opacity="0.7" />
        <circle cx="102" cy="260" r="3.5" fill="#F5F7F2" opacity="0.6" />
        <circle cx="250" cy="382" r="5.5" fill="url(#limeSphereGrad)" />
      </svg>

      {/* Central animated orb replacing the central circle */}
      <div
        className="absolute z-20 pointer-events-none"
        style={{ left: '50%', top: '38.4%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="animate-forge-float">
          <CenterOrbLoader />
        </div>
      </div>

      {/* Subtle floating glass badge overlay */}
      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full forge-glass text-xs text-[#F5F7F2] absolute bottom-6 left-6 z-20">
        <span className="w-2 h-2 rounded-full bg-[#C6F45B] animate-pulse" />
        <span className="text-[#A1AAA1]">Squad Synergy:</span>
        <span className="font-mono text-[#C6F45B] font-medium">94%</span>
      </div>
    </div>
  );
}

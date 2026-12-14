import React, { useState } from 'react';
import { SKILL_DIMENSIONS } from '../../data/mockData';
import { Badge } from '../common/Badge';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export function SkillMatrixSection() {
  const [activeId, setActiveId] = useState('aiml');

  const cx = 190;
  const cy = 190;
  const maxR = 132;
  const rings = [0.25, 0.5, 0.75, 1];

  const dataPoints = SKILL_DIMENSIONS.map((dim) => {
    const pt = polarToCartesian(cx, cy, (dim.score / 10) * maxR, dim.angle);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const activeDim = SKILL_DIMENSIONS.find((d) => d.id === activeId) || SKILL_DIMENSIONS[0];

  return (
    <section
      id="skill-matrix"
      className="py-14 sm:py-20 lg:py-28 border-b border-white/10 bg-[#0B100D]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Radar Illustration */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[380px] sm:max-w-[420px] forge-card rounded-3xl p-5 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-[#A1AAA1]">
                  6-Axis Skill Preview
                </span>
                <Badge tone="lime">0–10 Scale</Badge>
              </div>

              <svg
                viewBox="-16 -6 412 392"
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Six-dimensional developer skill matrix radar preview"
              >
                {/* Concentric hexagonal grid */}
                {rings.map((ratio) => {
                  const pts = SKILL_DIMENSIONS.map((dim) => {
                    const p = polarToCartesian(cx, cy, maxR * ratio, dim.angle);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  }).join(' ');
                  return (
                    <polygon
                      key={ratio}
                      points={pts}
                      fill="none"
                      stroke="rgba(255,255,255,0.09)"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Axis lines */}
                {SKILL_DIMENSIONS.map((dim) => {
                  const end = polarToCartesian(cx, cy, maxR, dim.angle);
                  return (
                    <line
                      key={dim.id}
                      x1={cx}
                      y1={cy}
                      x2={end.x}
                      y2={end.y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Filled skill polygon */}
                <polygon
                  points={dataPoints}
                  fill="rgba(198, 244, 91, 0.16)"
                  stroke="#C6F45B"
                  strokeWidth="2"
                />

                {/* Vertex nodes & labels */}
                {SKILL_DIMENSIONS.map((dim) => {
                  const node = polarToCartesian(cx, cy, (dim.score / 10) * maxR, dim.angle);
                  const labelPt = polarToCartesian(cx, cy, maxR + 26, dim.angle);
                  const isActive = dim.id === activeId;
                  return (
                    <g
                      key={dim.id}
                      onClick={() => setActiveId(dim.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isActive ? 7 : 4.5}
                        fill={isActive ? '#C6F45B' : '#050907'}
                        stroke="#C6F45B"
                        strokeWidth="2"
                      />
                      <text
                        x={labelPt.x}
                        y={labelPt.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isActive ? '#C6F45B' : '#A1AAA1'}
                        fontSize="11.5"
                        fontFamily="Inter, sans-serif"
                        fontWeight={isActive ? '600' : '400'}
                      >
                        {dim.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="mt-2 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-[#A1AAA1]">
                  Selected: <strong className="text-[#F5F7F2] font-medium">{activeDim.name}</strong>
                </span>
                <span className="font-mono text-[#C6F45B]">{activeDim.score} / 10</span>
              </div>
            </div>
          </div>

          {/* Right: Skill Matrix Explanation */}
          <div className="lg:col-span-6 space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6F45B]">
              Skill Intelligence
            </div>
            <h2
              className="text-3xl sm:text-4xl font-light tracking-tight text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Six dimensions that define a <span className="text-[#C6F45B]">complete</span> builder.
            </h2>
            <p className="text-base text-[#A1AAA1] leading-relaxed">
              Instead of flat keyword tags, GuildForge models every developer across six core
              execution axes from 0 to 10 — making complementary squad pairing effortless.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {SKILL_DIMENSIONS.map((dim) => {
                const isActive = dim.id === activeId;
                return (
                  <button
                    key={dim.id}
                    type="button"
                    onClick={() => setActiveId(dim.id)}
                    className={`text-left rounded-xl p-4 border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#151E17] border-[#C6F45B]/50'
                        : 'bg-[#101812] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-[#F5F7F2]">{dim.name}</span>
                      <span className="font-mono text-xs text-[#C6F45B]">{dim.score}</span>
                    </div>
                    <div className="text-xs text-[#68736A] mb-2.5">{dim.short}</div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C6F45B]"
                        style={{ width: `${dim.score * 10}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

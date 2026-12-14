import React from 'react';
import { SKILL_DIMENSION_META } from '../../data/skillDimensions';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export function SkillRadarChart({
  skills = {},
  compareSkills = null,
  activeDimension = null,
  onSelectDimension = null,
  size = 340,
  primaryLabel = 'Current',
  compareLabel = 'Required',
  labelColor = '#A1AAA1',
}) {
  const cx = 190;
  const cy = 190;
  const maxR = 124;
  const levels = [0.2, 0.4, 0.6, 0.8, 1];

  const primaryPoints = SKILL_DIMENSION_META.map((dim) => {
    const val = Math.max(0, Math.min(10, Number(skills[dim.key] || 0)));
    const pt = polarToCartesian(cx, cy, (val / 10) * maxR, dim.angle);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const comparePoints = compareSkills
    ? SKILL_DIMENSION_META.map((dim) => {
        const val = Math.max(0, Math.min(10, Number(compareSkills[dim.key] || 0)));
        const pt = polarToCartesian(cx, cy, (val / 10) * maxR, dim.angle);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      }).join(' ')
    : null;

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="-18 -6 416 392"
        style={{ maxWidth: `${size}px` }}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Six-dimensional skill radar chart"
      >
        {/* Circular reference levels */}
        {levels.map((ratio) => (
          <circle
            key={ratio}
            cx={cx}
            cy={cy}
            r={maxR * ratio}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeDasharray={ratio === 1 ? undefined : '3 4'}
          />
        ))}

        {/* Axis lines */}
        {SKILL_DIMENSION_META.map((dim) => {
          const end = polarToCartesian(cx, cy, maxR, dim.angle);
          return (
            <line
              key={dim.key}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
          );
        })}

        {/* Optional comparison polygon (e.g., Required Squad Coverage) */}
        {comparePoints && (
          <polygon
            points={comparePoints}
            fill="rgba(245, 247, 242, 0.06)"
            stroke="rgba(245, 247, 242, 0.5)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="transition-all duration-300"
          />
        )}

        {/* Primary Lime Polygon */}
        <polygon
          points={primaryPoints}
          fill="rgba(198, 244, 91, 0.18)"
          stroke="#C6F45B"
          strokeWidth="2"
          className="transition-all duration-300"
        />

        {/* Data points & labels */}
        {SKILL_DIMENSION_META.map((dim) => {
          const val = Math.max(0, Math.min(10, Number(skills[dim.key] || 0)));
          const pt = polarToCartesian(cx, cy, (val / 10) * maxR, dim.angle);
          const labelPt = polarToCartesian(cx, cy, maxR + 28, dim.angle);
          const isActive = activeDimension === dim.key;

          return (
            <g
              key={dim.key}
              onClick={() => onSelectDimension && onSelectDimension(dim.key)}
              className={onSelectDimension ? 'cursor-pointer' : ''}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 6.5 : 4.5}
                fill={isActive ? '#C6F45B' : '#050907'}
                stroke="#C6F45B"
                strokeWidth="2"
                className="transition-all duration-200"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isActive ? '#C6F45B' : labelColor}
                fontSize="11.5"
                fontFamily="Inter, sans-serif"
                fontWeight={isActive ? '600' : '400'}
              >
                {dim.label}
              </text>
            </g>
          );
        })}
      </svg>

      {compareSkills && (
        <div className="flex items-center gap-5 text-xs text-[#A1AAA1] mt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#C6F45B]" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t border-dashed border-[#F5F7F2]/60" />
            {compareLabel}
          </span>
        </div>
      )}
    </div>
  );
}

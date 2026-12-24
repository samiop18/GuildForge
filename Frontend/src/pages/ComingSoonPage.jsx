import React from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { RetroTvStage } from '../components/common/RetroTvStage';
import { SidebarNavIcon, ArrowRightIcon } from '../components/common/Icons';

export function ComingSoonPage({
  title,
  icon = 'workspace',
  description,
  badgeText = 'Coming Soon',
  backdropChars = ['S', 'O', 'N'],
  secondaryAction = { label: 'Explore Squads', to: '/squads' },
}) {
  return (
    <AppLayout pageTitle={title}>
      <div className="relative min-h-[72vh] flex flex-col items-center justify-center px-4 pb-8 text-center overflow-hidden">
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(198, 244, 91, 0.08) 0%, rgba(5, 9, 7, 0) 68%)',
          }}
        />

        <div className="relative z-10 w-full flex flex-col items-center">
          <RetroTvStage
            screenText="COMING SOON"
            backdropChars={backdropChars}
            compact
          />

          <div className="max-w-lg space-y-4 mt-1">
            <div className="flex items-center justify-center gap-2">
              <Badge tone="lime" dot>
                <span className="inline-flex items-center gap-1.5">
                  <SidebarNavIcon name={icon} className="w-3.5 h-3.5" />
                  <span>{badgeText}</span>
                </span>
              </Badge>
            </div>

            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title} — <span className="text-[#C6F45B]">Coming Soon</span>
            </h2>

            <p className="text-sm text-[#A1AAA1] leading-relaxed">
              {description ||
                'This module is being forged for the next release and will plug directly into your GuildForge squads and developer profile.'}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <Button variant="primary" size="md" to="/dashboard">
                <span>Return to Dashboard</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
              {secondaryAction && (
                <Button variant="secondary" size="md" to={secondaryAction.to}>
                  {secondaryAction.label}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

import React from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SidebarNavIcon, ArrowRightIcon } from '../components/common/Icons';

export function ComingSoonPage({ title, icon = 'workspace', description }) {
  return (
    <AppLayout pageTitle={title}>
      <div className="min-h-[68vh] flex items-center justify-center">
        <div className="max-w-lg w-full forge-card rounded-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#151E17] border border-[#C6F45B]/30 flex items-center justify-center text-[#C6F45B]">
            <SidebarNavIcon name={icon} className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <Badge tone="lime" dot>
              Phase 2 / 3 Module
            </Badge>
            <h2
              className="text-2xl font-light text-[#F5F7F2] pt-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
            <p className="text-sm text-[#A1AAA1] leading-relaxed">
              {description ||
                'Coming in the next development phase. This route is wired into the GuildForge application shell for seamless navigation.'}
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            <Button variant="primary" size="md" to="/dashboard">
              <span>Return to Dashboard</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

import React from 'react';
import { ComingSoonPage } from './ComingSoonPage';

export function WorkspacePage() {
  return (
    <ComingSoonPage
      title="Collaborative Workspace"
      icon="workspace"
      badgeText="Phase 3 Module"
      description="Shared project boards, Kanban task pipelines, milestone tracking, and squad collaboration rooms are currently under development for the upcoming release."
      secondaryAction={{ label: 'Explore Hackathons', to: '/hackathons' }}
    />
  );
}

import React from 'react';
import { ComingSoonPage } from './ComingSoonPage';

export function MessagesPage() {
  return (
    <ComingSoonPage
      title="Team Chats"
      icon="messages"
      badgeText="Phase 3 Module"
      description="Direct developer messaging and squad group channels are currently being forged with real-time backend infrastructure and will arrive in the upcoming release."
      secondaryAction={{ label: 'View My Squads', to: '/squads' }}
    />
  );
}

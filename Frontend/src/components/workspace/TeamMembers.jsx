import React from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export function TeamMembers({ members, ownerId }) {
  return (
    <section className="forge-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3
          className="text-lg font-light text-[#F5F7F2]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Squad Members ({members.length})
        </h3>
        <span className="text-xs text-[#68736A]">Active Collaborators</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {members.map((member) => {
          const isOwner = member.id === ownerId;
          return (
            <div
              key={member.id}
              className="rounded-xl bg-[#0B100D] border border-white/10 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 flex items-center justify-center text-xs font-mono text-[#C6F45B] shrink-0">
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#F5F7F2] truncate">
                        {member.fullName}
                      </span>
                      {isOwner && <Badge tone="lime">Owner</Badge>}
                    </div>
                    <div className="text-xs font-mono text-[#68736A] truncate">
                      @{member.username}
                    </div>
                  </div>
                </div>
                <Badge tone="neutral">{member.availability}</Badge>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                <span className="text-[#A1AAA1] truncate">{member.primarySpecialization}</span>
                <Button variant="secondary" size="sm" to={`/profile/${member.username}`}>
                  View Profile
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

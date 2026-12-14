import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { HACKATHONS_DATA } from '../data/hackathons';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ArrowRightIcon } from '../components/common/Icons';

export function HackathonDetailPage() {
  const { id } = useParams();
  const hackathon = HACKATHONS_DATA.find((h) => h.id === id);

  if (!hackathon) {
    return (
      <AppLayout pageTitle="Hackathon Not Found">
        <div className="forge-card rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h2 className="text-xl font-light text-[#F5F7F2]">Hackathon not found</h2>
          <Button variant="primary" size="sm" to="/hackathons">
            Back to Hackathons
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout pageTitle={hackathon.name}>
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link
            to="/hackathons"
            className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
          >
            ← Back to Hackathons
          </Link>
          <span className="text-xs text-[#68736A]">Sample Event Details</span>
        </div>

        {/* Hero Card */}
        <section className="forge-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="lime" dot>
                  {hackathon.status}
                </Badge>
                <Badge tone="elevated">{hackathon.category}</Badge>
                <Badge tone="neutral">{hackathon.mode}</Badge>
              </div>
              <h2
                className="text-2xl sm:text-4xl font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {hackathon.name}
              </h2>
              <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">
                {hackathon.overview}
              </p>
            </div>

            <div className="shrink-0">
              <Button variant="primary" size="lg" to="/discovery/teams">
                <span>Find a Squad</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Prize Pool</div>
              <div className="text-sm font-medium text-[#C6F45B] mt-1">{hackathon.prizePool}</div>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Event Dates</div>
              <div className="text-sm font-mono text-[#F5F7F2] mt-1">{hackathon.eventDate}</div>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Registration Deadline</div>
              <div className="text-sm font-mono text-[#F5F7F2] mt-1">
                {hackathon.registrationDeadline}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Team Size</div>
              <div className="text-sm font-mono text-[#F5F7F2] mt-1">{hackathon.teamSize}</div>
            </div>
          </div>
        </section>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 forge-card rounded-2xl p-6 space-y-4">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Rules &amp; Eligibility
            </h3>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5 text-xs text-[#A1AAA1]">
              <strong className="text-[#F5F7F2] font-medium">Eligibility: </strong>
              {hackathon.eligibility}
            </div>
            <ul className="space-y-2 text-sm text-[#A1AAA1]">
              {hackathon.rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B] mt-2 shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-6 forge-card rounded-2xl p-6 space-y-5">
            <div>
              <h3
                className="text-lg font-light text-[#F5F7F2] mb-3"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Timeline
              </h3>
              <div className="space-y-2.5">
                {hackathon.timeline.map((step) => (
                  <div
                    key={step.label}
                    className="rounded-xl bg-[#0B100D] border border-white/10 p-3 flex items-center justify-between text-xs"
                  >
                    <span className="text-[#F5F7F2]">{step.label}</span>
                    <span className="font-mono text-[#C6F45B]">{step.date}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#68736A] mb-2">Relevant Technologies</div>
              <div className="flex flex-wrap gap-1.5">
                {hackathon.technologies.map((tech) => (
                  <Badge key={tech} tone="elevated">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}

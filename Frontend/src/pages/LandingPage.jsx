import React from 'react';
import { Navbar } from '../components/landing/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { SkillMatrixSection } from '../components/landing/SkillMatrixSection';
import { FinalCtaSection } from '../components/landing/FinalCtaSection';
import { Footer } from '../components/landing/Footer';
import { CursorGridSpotlight } from '../components/landing/CursorGridSpotlight';

export function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#050907] text-[#F5F7F2] flex flex-col">
      <CursorGridSpotlight />
      <Navbar />
      <main className="flex-1 relative z-10">
        <HeroSection />
        <HowItWorksSection />
        <SkillMatrixSection />
        <FinalCtaSection />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

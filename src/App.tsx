import React, { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Project } from './data/portfolioData';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WhyMeArchSection } from './components/WhyMeArchSection';
import { HowWeWorkSection } from './components/HowWeWorkSection';
import { RevolvingProjects } from './components/RevolvingProjects';
import { InteractiveHudDemo } from './components/InteractiveHudDemo';
import { AboutJourneySection } from './components/AboutJourneySection';
import { FieldNotesSection } from './components/FieldNotesSection';
import { SkillsSection } from './components/SkillsSection';
import { FreelanceServices } from './components/FreelanceServices';
import { FreelanceEstimator } from './components/FreelanceEstimator';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [contactSubject, setContactSubject] = useState<string>('');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectService = (serviceName: string) => {
    setContactSubject(`Commission Inquiry: ${serviceName}`);
    scrollToSection('contact');
  };

  const handleInitiateInquiry = (projectName: string) => {
    setContactSubject(`Project Commission: ${projectName}`);
    scrollToSection('contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#070606] text-[#F6F1E7]">
        <ScrollProgressBar />

        <Navbar onStartProject={() => scrollToSection('estimator')} />

        <main>
          <HeroSection
            onSelectProject={setSelectedProject}
            onScrollToProjects={() => scrollToSection('projects')}
            onScrollToEstimator={() => scrollToSection('estimator')}
          />

          <WhyMeArchSection />

          <HowWeWorkSection onSelectProject={setSelectedProject} />

          <RevolvingProjects onSelectProject={setSelectedProject} />

          <InteractiveHudDemo />

          <AboutJourneySection />

          <FieldNotesSection />

          <SkillsSection />

          <FreelanceServices onSelectService={handleSelectService} />

          <FreelanceEstimator />

          <FaqSection />

          <ContactSection initialSubject={contactSubject} />
        </main>

        <Footer />

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onInitiateInquiry={handleInitiateInquiry}
        />
      </div>
    </MotionConfig>
  );
}

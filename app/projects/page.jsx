'use client';
import { useState } from 'react';
import { TermsModal } from '@/components/projects/TermsModal';
import { BrandsCollaboration } from '@/components/projects/BrandsCollaboration';
import { ProjectsSection } from '@/components/projects/ProjectsSection';
import OurIdentity from '@/components/projects/OurIdentity';
import Hero from '@/components/shared/HeroSection';

const ProjectsPage = () => {
  const [termsAccepted, setTermsAccepted] = useState(false);

  return (
    <div>
      {!termsAccepted && <TermsModal onAccept={() => setTermsAccepted(true)} />}

      {termsAccepted && (
        <main>
          <Hero
            image='https://images.unsplash.com/photo-1655036387197-566206c80980?q=80&w=1170&auto=format&fit=crop'
            title='Powering Possibilities'
            subtitle='See how our global projects push boundaries with fast, intelligent computing'
            height='h-[32vh]'
            overlayOpacity={0.65}
          />
          <BrandsCollaboration />
          <OurIdentity />
          <ProjectsSection />
        </main>
      )}
    </div>
  );
};

export default ProjectsPage;

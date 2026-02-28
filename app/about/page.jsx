import Hero from '@/components/shared/HeroSection';
import { HowItWorks } from '@/components/about/HowItWorks';
import { MissionSection } from '@/components/about/Mission';
import { StorySection } from '@/components/about/StorySection';

export default function AboutPage() {
  return (
    <div className='bg-white'>
      <Hero
        image='https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1176'
        title='Humanizing AI Through Global Collaboration'
        subtitle='Bridging the gap between human intelligence and artificial intelligence'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <StorySection />
      <MissionSection />
      <HowItWorks />
    </div>
  );
}

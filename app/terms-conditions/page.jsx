import Hero from '@/components/shared/HeroSection';
import { TermsContent } from '@/components/terms';

const TermsAndConditions = () => {
  return (
    <div className='min-h-screen bg-gray-50 mb-10'>
      <Hero
        image='https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=1169&auto=format&fit=crop'
        title='Terms of Service'
        subtitle='Understand your rights and responsibilities when using our GPU platform services'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <TermsContent />
    </div>
  );
};

export default TermsAndConditions;

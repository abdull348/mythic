import { Users, Globe } from 'lucide-react';

export const StorySection = () => (
  <section className='py-16 bg-white'>
    <div className='max-w-7xl mx-auto px-4 md:px-6 grid md:grid-cols-1 gap-12 items-center'>
      <div className='max-w-5xl'>
        <div className='flex items-center gap-3 mb-4'>
          <div className='bg-orange-100 p-2 rounded-lg'>
            <Users className='h-5 w-5 text-orange-600' />
          </div>
          <h2 className='text-2xl md:text-3xl font-semibold text-gray-900'>
            Our Story
          </h2>
        </div>
        <p className='text-gray-600 text-lg md:text-xl mb-4 leading-relaxed'>
          Founded by a team of technologists and linguists, we saw one truth: AI
          gets smarter when it learns from human voices, not just data. Today,
          we empower thousands around the world to earn from home by helping
          train the next generation of AI.
        </p>
        <div className='flex items-center gap-3 mt-6'>
          <div className='flex items-center gap-2 text-orange-600'>
            <Globe className='h-5 w-5' />
            <span className='font-medium'>Global Community</span>
          </div>
          <div className='h-5 w-px bg-gray-300'></div>
          <span className='text-gray-500'>50,000+ Contributors</span>
        </div>
      </div>
    </div>
  </section>
);

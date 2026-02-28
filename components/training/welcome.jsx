import { Trophy, ChevronRight } from 'lucide-react';

export const WelcomeCard = () => (
  <div className='text-center animate-fade-in'>
    <div className='bg-white rounded-xl shadow-lg md:p-16 p-7 inline-block'>
      <Trophy className='h-10 w-10 text-indigo-600 mx-auto mb-6' />
      <h1 className='text-2xl md:text-3xl font-bold text-gray-800 mb-4'>
        Welcome to GPU Mastery Training!
      </h1>
      <p className='text-gray-600 text-lg max-w-2xl mx-auto mb-6'>
        Complete this quick onboarding to unlock premium features and earn{' '}
        <span className='font-semibold text-amber-600'>credit</span>!
      </p>
      <div className='flex justify-center'>
        <div className='animate-pulse flex items-center text-indigo-600'>
          <span>Starting in 5 seconds</span>
          <ChevronRight className='ml-2 h-5 w-5' />
        </div>
      </div>
    </div>
  </div>
);

import { ClipboardList, Cpu, BadgeDollarSign, CheckCircle } from 'lucide-react';

export const HowItWorks = () => (
  <section className='py-16 bg-white'>
    <div className='max-w-6xl mx-auto px-4 md:px-6'>
      <div className='text-center mb-12'>
        <h2 className='text-3xl font-bold text-gray-900 mb-4'>
          How Mythic Works
        </h2>
        <p className='text-xl text-gray-600 max-w-2xl mx-auto'>
          A simple process with powerful results
        </p>
      </div>

      <div className='grid md:grid-cols-3 gap-8'>
        <div className='relative'>
          <div className='absolute -left-4 top-0 h-full w-px bg-gray-200 md:hidden'></div>
          <div className='flex items-start gap-4'>
            <div className='bg-blue-100 p-3 rounded-lg flex-shrink-0'>
              <ClipboardList className='h-6 w-6 text-blue-600' />
            </div>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                Submit Projects
              </h3>
              <p className='text-gray-600'>
                Companies provide their AI requirements to our platform
              </p>
            </div>
          </div>
        </div>

        <div className='relative'>
          <div className='absolute -left-4 top-0 h-full w-px bg-gray-200 md:hidden'></div>
          <div className='flex items-start gap-4'>
            <div className='bg-purple-100 p-3 rounded-lg flex-shrink-0'>
              <Cpu className='h-6 w-6 text-purple-600' />
            </div>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                Distributed Work
              </h3>
              <p className='text-gray-600'>
                Our global community completes the AI training tasks
              </p>
            </div>
          </div>
        </div>

        <div className='relative'>
          <div className='absolute -left-4 top-0 h-full w-px bg-gray-200 md:hidden'></div>
          <div className='flex items-start gap-4'>
            <div className='bg-emerald-100 p-3 rounded-lg flex-shrink-0'>
              <BadgeDollarSign className='h-6 w-6 text-emerald-600' />
            </div>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                Get Results
              </h3>
              <p className='text-gray-600'>
                Companies receive trained models, contributors get paid
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className='mt-12 grid md:grid-cols-2 p-1 md:p-5 gap-8 items-center mb-5'>
        <div className='relative rounded-xl overflow-hidden shadow-lg h-80'>
          <img
            src='/training.jpg'
            alt='AI training process'
            className='w-full h-full object-cover'
          />
        </div>
        <div>
          <h3 className='text-xl font-semibold text-gray-900 mb-4'>
            Mythic Advantage
          </h3>
          <p className='text-gray-600 mb-4'>
            Our unique leveling system allows contributors to start small and
            grow their earnings as they gain experience. Each completed project
            unlocks new opportunities.
          </p>
          <ul className='space-y-3'>
            {[
              'No technical experience required',
              'Daily payments via multiple methods',
              '24/7 platform access',
              'Community support and resources',
            ].map((item, i) => (
              <li key={i} className='flex items-start gap-2'>
                <CheckCircle className='h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0' />
                <span className='text-gray-600'>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

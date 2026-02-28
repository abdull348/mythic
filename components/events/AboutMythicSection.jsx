import Image from 'next/image';
import { Puzzle } from 'lucide-react';
import innovation from '@/public/innovation.svg';

export default function AboutMythicSection() {
  const features = [
    {
      icon: Puzzle,
      text: 'Access powerful GPU resources on demand',
    },
    {
      icon: Puzzle,
      text: 'Learn through hands-on simulation-based training',
    },
    {
      icon: Puzzle,
      text: 'Connect with merchants and users for collaborative opportunities',
    },
  ];

  return (
    <section className='py-8 md:py-25 bg-white mb-10 md:mb-0'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
          <div className='relative flex justify-center'>
            <div className='w-full max-w-md overflow-hidden p-2'>
              <Image
                src={innovation}
                alt='Mythic Platform Overview'
                width={500}
                height={350}
                className='w-full h-auto object-contain'
              />
            </div>
          </div>

          <div>
            <h2 className='text-2xl md:text-3xl font-medium text-gray-900 mb-4'>
              Empowering Innovation Through Technology
            </h2>
            <p className='text-md text-gray-700 mb-6 leading-relaxed'>
              Mythic is designed to bridge the gap between learning,
              high-performance computing, and real-world applications. Whether
              you're training, renting GPUs, or collaborating on projects, we
              provide the tools and platform you need to succeed.
            </p>

            <ul className='space-y-4 mb-8'>
              {features.map((feature, index) => (
                <li
                  key={index}
                  className='flex items-center space-x-3 space-y-1'
                >
                  <span className='flex items-center justify-center text-indigo-600'>
                    <feature.icon className='h-4 w-4' />
                  </span>
                  <span className='text-gray-600 leading-none mb-1'>
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';
import { BookOpen, Cpu, Rocket } from 'lucide-react';

const platformFeatures = [
  {
    title: 'AI Training',
    description:
      'Learn and contribute to AI development through structured training programs.',
    icon: BookOpen,
    color: 'text-blue-600',
  },
  {
    title: 'Market',
    description:
      'Access premium computing power for efficient AI project completion.',
    icon: Cpu,
    color: 'text-emerald-600',
  },
  {
    title: 'Real Projects',
    description:
      'Participate in actual AI cooperation projects with global impact.',
    icon: Rocket,
    color: 'text-purple-600',
  },
];

export default function Platform() {
  return (
    <section className='py-20 bg-white'>
      <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='text-center mb-16'>
          <h2 className='text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-4'>
            Platform Features
          </h2>
          <p className='text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light'>
            Powerful tools and opportunities for AI cooperation and development.
          </p>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          {platformFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className='group rounded-2xl border-0 sm:border md:border-gray-200 bg-white p-4 md:p-6 hover:shadow-md transition-shadow duration-300'
              >
                <div className='flex items-center justify-center w-10 h-10 md:w-12 md:h-12 mx-auto mb-4 rounded-lg bg-gray-100'>
                  <Icon className={`h-5 w-5 md:h-6 md:w-6 ${feature.color}`} />
                </div>
                <h3 className='text-xl font-semibold text-gray-900 text-center mb-2'>
                  {feature.title}
                </h3>
                <p className='text-gray-600 text-center text-sm leading-relaxed font-light'>
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { Cpu, BookOpen, Users } from 'lucide-react';

export default function ValuePropositionSection() {
  const features = [
    {
      title: 'High-Performance Computing',
      description:
        'Rent powerful GPUs for AI, machine learning, and intensive computing tasks.',
      icon: Cpu,
      color: 'indigo',
    },
    {
      title: 'Interactive Training',
      description:
        'Improve your skills through gamified learning and real-time feedback.',
      icon: BookOpen,
      color: 'blue',
    },
    {
      title: 'Collaboration Tools',
      description:
        'Work with merchants and users to build, share, and grow together.',
      icon: Users,
      color: 'purple',
    },
  ];

  return (
    <section className='bg-gradient-to-b from-gray-50 to-white py-8 md:py-25'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='text-center mb-12'>
          <h2 className='text-2xl md:text-3xl font-bold text-gray-900'>
            Why Choose Mythic?
          </h2>
          <p className='mt-4 text-lg text-gray-600 max-w-2xl mx-auto'>
            We combine learning, computing power, and collaboration into one
            unified platform.
          </p>
        </div>

        <div className='grid md:grid-cols-3 gap-8'>
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const colorMap = {
              indigo: {
                bg: 'bg-indigo-50',
                text: 'text-indigo-600',
                iconBg: 'bg-indigo-100',
              },
              blue: {
                bg: 'bg-blue-50',
                text: 'text-blue-600',
                iconBg: 'bg-blue-100',
              },
              purple: {
                bg: 'bg-purple-50',
                text: 'text-purple-600',
                iconBg: 'bg-purple-100',
              },
            };

            return (
              <div
                key={index}
                className={`${
                  colorMap[feature.color].bg
                } rounded-md shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow`}
              >
                <div
                  className={`inline-flex items-center justify-center h-12 w-12 rounded-lg ${
                    colorMap[feature.color].iconBg
                  } ${colorMap[feature.color].text} mb-5`}
                >
                  <Icon className='h-6 w-6' />
                </div>
                <h3 className='text-xl font-semibold text-gray-900 mb-3'>
                  {feature.title}
                </h3>
                <p className='text-gray-600'>{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { Target, CircleDashed, Building2, User, Cpu } from 'lucide-react';

export const MissionSection = () => (
  <section className='relative py-16 bg-gradient-to-r from-blue-50 to-sky-50 overflow-hidden'>
    <CircleDashed className='absolute -right-20 -top-20 h-82 w-82 text-sky-100' />
    <CircleDashed className='absolute -left-20 -bottom-20 h-82 w-82 text-sky-100' />

    <div className='max-w-4xl mx-auto px-4 md:px-6 text-center relative'>
      <div className='inline-flex items-center gap-2 bg-white px-4 py-1 rounded-full mb-6 shadow-sm'>
        <Target className='h-4 w-4 text-sky-600' />
        <span className='text-sky-700 text-sm font-medium'>Our Purpose</span>
      </div>
      <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-6'>
        A smarter, more inclusive digital future
      </h2>
      <p className='text-xl text-gray-600 max-w-3xl mx-auto mb-8'>
        Where AI learns from diverse voices, languages, and life experiences
        across the globe
      </p>

      <div className='grid md:grid-cols-3 gap-6 mt-12 '>
        {[
          {
            title: 'For Companies',
            desc: 'Tailored AI solutions designed by our expert team',
            icon: <Building2 className='h-8 w-8 text-orange-600 mx-auto' />,
          },
          {
            title: 'For Contributors',
            desc: 'Flexible income opportunities with daily payouts',
            icon: <User className='h-8 w-8 text-orange-600 mx-auto' />,
          },
          {
            title: 'For AI',
            desc: 'Diverse training data from real human interactions',
            icon: <Cpu className='h-8 w-8 text-orange-600 mx-auto' />,
          },
        ].map((item, i) => (
          <div key={i} className='p-6 rounded-xl shadow-md hover:shadow-xl'>
            <div className='mb-4S'>{item.icon}</div>
            <h3 className='text-lg font-semibold text-gray-900 mb-2'>
              {item.title}
            </h3>
            <p className='text-gray-600'>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

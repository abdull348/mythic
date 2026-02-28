'use client';
import { useRouter } from 'next/navigation';
import {
  Wallet,
  ChartCandlestick,
  Blocks,
  ChevronRight,
  Microchip,
} from 'lucide-react';

const features = [
  {
    label: 'Wallet',
    description: 'Track earnings and exchange training coins for cash',
    icon: Wallet,
    href: '/profile',
    tab: 'wallet',
    gradient: 'from-emerald-600 to-emerald-800',
    hoverColor: 'hover:border-emerald-300',
    shadowColor: 'hover:shadow-emerald-200/50',
  },
  {
    label: 'Trainings',
    description:
      'Advancing AI through human-generated descriptions and summaries of images and videos',
    icon: Blocks,
    href: '/training',
    gradient: 'from-amber-600 to-amber-800',
    hoverColor: 'hover:border-amber-300',
    shadowColor: 'hover:shadow-amber-200/50',
  },
  {
    label: 'GPU',
    description:
      'Leverage GPU computing power through rental services to unlock potential opportunities',
    icon: Microchip,
    href: '/gpu',
    gradient: 'from-slate-600 to-slate-800',
    hoverColor: 'hover:border-slate-300',
    shadowColor: 'hover:shadow-slate-200/50',
  },
  {
    label: 'AI-Driven Trading',
    description:
      'Engage in intelligent trading through AI-driven automated models',
    icon: ChartCandlestick,
    href: '/trading',
    gradient: 'from-blue-600 to-blue-800',
    hoverColor: 'hover:border-blue-300',
    shadowColor: 'hover:shadow-blue-200/50',
  },
];

export default function FeatureCardGrid() {
  const router = useRouter();

  const handleRedirect = (tab) => {
    if (tab) {
      sessionStorage.setItem('defaultTab', tab);
    }
    router.push('/profile');
  };

  return (
    <section className='bg-gray-50 py-16'>
      <div className='max-w-7xl mx-auto px-4 md:px-8'>
        <div className='text-center mb-12'>
          <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-8 tracking-tight'>
            AI Collaboration Platform
          </h2>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto'>
            <div className='rounded-2xl border-0 sm:border md:border-gray-50 shadow-sm p-2 md:p-4'>
              <h3 className='text-lg font-medium text-gray-800 mb-2'>
                Human-Centered AI Innovation
              </h3>
              <p className='text-gray-600 text-sm leading-relaxed font-light'>
                Advance AI with image, video, and content summarization for more
                human-like systems.
              </p>
            </div>

            <div className='rounded-2xl border-0 sm:border md:border-gray-50 shadow-sm p-2 md:p-4'>
              <h3 className='text-lg font-medium text-gray-800 mb-2'>
                High-Performance Computing
              </h3>
              <p className='text-gray-600 text-sm leading-relaxed font-light'>
                Rent TOPS to complete tasks efficiently and earn rewards as you
                level up.
              </p>
            </div>

            <div className='rounded-2xl border-0 sm:border md:border-gray-50 shadow-sm p-2 md:p-4'>
              <h3 className='text-lg font-medium text-gray-800 mb-2'>
                Smarter Trading
              </h3>
              <p className='text-gray-600 text-sm leading-relaxed font-light'>
                Access profit opportunities with AI trading models trusted by
                leading global firms.
              </p>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
          {features.map(
            (
              {
                label,
                description,
                icon: Icon,
                href,
                tab,
                gradient,
                hoverColor,
                shadowColor,
              },
              i
            ) => (
              <button
                key={label}
                onClick={() => (tab ? handleRedirect(tab) : router.push(href))}
                className={`
                  group w-full text-left bg-white border border-gray-200 ${hoverColor}
                  rounded-2xl px-5 py-5 sm:p-6 shadow-sm ${shadowColor} hover:shadow-lg
                  hover:-translate-y-1 transition-all duration-300 cursor-pointer
                  flex justify-between items-center gap-4
                `}
              >
                <div className='flex-1'>
                  <div
                    className={`w-10 h-10 md:w-12 md:h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-md`}
                  >
                    <Icon className='h-5 w-5 md:h-6 md:w-6 text-white' />
                  </div>

                  <h3 className='text-lg font-semibold text-gray-900 mb-1 group-hover:text-gray-700 transition-colors'>
                    {label}
                  </h3>
                  <p className='text-sm text-gray-600 font-light leading-relaxed'>
                    {description}
                  </p>
                </div>
                <ChevronRight className='h-5 w-5 text-gray-400 group-hover:text-gray-600 transition-colors' />
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}

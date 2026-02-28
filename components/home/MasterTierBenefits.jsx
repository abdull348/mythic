'use client';
import { useState } from 'react';
import {
  Crown,
  TrendingUp,
  Zap,
  Globe,
  Award,
  Users,
  Cpu,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';

export default function MasterTierBenefits() {
  const [activeTab, setActiveTab] = useState('benefits');

  const stats = [
    {
      label: 'Global Contributors',
      value: '50K+',
      icon: Users,
      color: 'text-blue-600',
    },
    {
      label: 'AI Auto Trading Revenue',
      value: '$ 124M+',
      icon: Cpu,
      color: 'text-emerald-600',
    },
    {
      label: 'TOPS Rental Shares',
      value: '$ 2.8M',
      icon: TrendingUp,
      color: 'text-purple-600',
    },
    {
      label: 'Languages Supported',
      value: '150+',
      icon: Globe,
      color: 'text-amber-600',
    },
  ];

  const eligibilityRequirements = [
    {
      title: 'Earn from Projects',
      description:
        'Complete 50+ AI cooperation projects with 95%+ quality rating',
      icon: Award,
    },
    {
      title: 'Global Ranking',
      description: 'Maintain top 1% position among global AI contributors',
      icon: Crown,
    },
    {
      title: 'Market',
      description: 'Rent and utilize $5,000+ worth of computing power monthly',
      icon: Cpu,
    },
    {
      title: 'Community Leadership',
      description:
        'Mentor 10+ junior contributors and lead collaborative projects',
      icon: Users,
    },
  ];

  const masterBenefits = [
    {
      title: 'Revenue Sharing Program',
      description: "Earn 15% share of platform's monthly TOPS rental profits",
      value: '$5,000-15,000/month',
      icon: TrendingUp,
    },
    {
      title: 'Exclusive AI Projects',
      description:
        'Access to enterprise-grade AI development and research projects',
      value: '$50-200/task',
      icon: Zap,
    },
    {
      title: 'Premium TOPS Access',
      description:
        'Priority access to latest GPU clusters and quantum computing resources',
      value: 'Unlimited',
      icon: Cpu,
    },
    {
      title: 'Global Recognition',
      description:
        "Featured in Mythic's annual AI cooperation summit and publications",
      value: 'Priceless',
      icon: Award,
    },
  ];

  return (
    <section className='relative bg-gradient-to-b from-white via-gray-50 to-blue-50 py-20 overflow-hidden'>
      <div className='absolute top-0 left-0 w-96 h-96 bg-blue-100 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl opacity-30' />
      <div className='absolute bottom-0 right-0 w-96 h-96 bg-purple-100 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl opacity-20' />

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10'>
        <div className='text-center mb-16'>
          <div className='inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 text-sm font-medium mb-4'>
            <Crown className='w-4 h-4 mr-2' />
            Elite Tier Program
          </div>
          <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4 tracking-tight'>
            <span className='bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent'>
              Master Tier
            </span>{' '}
            Benefits
          </h2>
          <p className='text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed'>
            Join the elite circle of AI cooperation masters and unlock
            unprecedented earning potential through our premium partnership
            program
          </p>
        </div>

        <div className='grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16'>
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div
                key={index}
                className='bg-white rounded-2xl p-0 md:p-6 border-0 sm:border md:border-gray-300 text-center'
              >
                <div className='w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4'>
                  <IconComponent
                    className={`h-5 w-5 md:h-6 md:w-6 ${stat.color}`}
                  />
                </div>
                <div className={`text-2xl font-bold ${stat.color} mb-1`}>
                  {stat.value}
                </div>
                <div className='text-sm text-gray-600'>{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* <div className='flex justify-center mb-12'>
          <div className='bg-white rounded-full p-1 shadow-md border border-gray-200'>
            <button
              onClick={() => setActiveTab('benefits')}
              className={`px-6 py-2 md:py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === 'benefits'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Benefits
            </button>
            <button
              onClick={() => setActiveTab('eligibility')}
              className={`px-6 py-2 md:py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === 'eligibility'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Qualification
            </button>
          </div>
        </div>

        {activeTab === 'benefits' && (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-8 mb-16'>
            {masterBenefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <div
                  key={index}
                  className='bg-white rounded-2xl p-3 md:p-6 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300'
                >
                  <div className='flex items-start'>
                    <div className='w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center mr-4 flex-shrink-0'>
                      <IconComponent className='h-5 w-5 md:h-6 md:w-6 text-white' />
                    </div>
                    <div className='flex-1'>
                      <div className='flex justify-between items-start mb-1'>
                        <h3 className='text-lg font-semibold text-gray-900'>
                          {benefit.title}
                        </h3>
                        <span className='text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full'>
                          {benefit.value}
                        </span>
                      </div>
                      <p className='text-sm text-gray-600 leading-relaxed'>
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'eligibility' && (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-8 mb-16'>
            {eligibilityRequirements.map((requirement, index) => {
              const IconComponent = requirement.icon;
              return (
                <div
                  key={index}
                  className='bg-white rounded-2xl p-3 md:p-6 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300'
                >
                  <div className='flex items-start'>
                    <div className='w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-4 flex-shrink-0'>
                      <IconComponent className='h-5 w-5 md:h-6 md:w-6 text-white' />
                    </div>
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 mb-1'>
                        {requirement.title}
                      </h3>
                      <p className='text-sm text-gray-600 leading-relaxed'>
                        {requirement.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )} */}

        <div className='bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-6 md:p-12 text-center text-white shadow-2xl'>
          <div className='max-w-3xl mx-auto'>
            <div className='w-12 h-12 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6'>
              <Crown className='w-6 h-6 text-white' />
            </div>
            <h3 className='text-3xl md:text-4xl font-bold mb-4'>
              Ready to Join the Elite?
            </h3>
            <p className='text-lg text-gray-300 mb-8 leading-relaxed'>
              Unlock AI collaboration opportunities and enjoy guaranteed profit
              sharing. Begin your training journey and progressively advance
              your worker level.
            </p>
            <div className='flex flex-col sm:flex-row justify-center'>
              <Link
                href='/training'
                className='group inline-flex items-center px-6 py-2  bg-gradient-to-br from-amber-500 to-yellow-800 text-white font-normal rounded-full hover:bg-gray-100 transition-all duration-300 shadow-lg'
              >
                Continue your Training
                <ChevronRight className='ml-2 w-5 h-5 text-white transform transition-transform duration-300 group-hover:translate-x-1' />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

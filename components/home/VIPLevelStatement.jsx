'use client';
import { useState } from 'react';
import {
  ChevronDown,
  Star,
  TrendingUp,
  Zap,
  Award,
  Crown,
  Globe,
  Users,
  Cpu,
  Shield,
} from 'lucide-react';

const VipLevelStatement = () => {
  const [expandedLevel, setExpandedLevel] = useState(null);

  const levels = [
    {
      name: 'Intern',
      icon: Star,
      times: '1 practice Training',
      earning: '$2',
      topRental: '$30/month',
      color: 'indigo',
      description: 'Special Practice: Setting the Wallet',
    },
    {
      name: 'Junior',
      icon: Star,
      times: '3 Trainings/Day',
      earning: '$2',
      topRental: '$180/month',
      color: 'slate',
      description: 'Special Practice: Complete 1st time withdrawal',
    },
    {
      name: 'Advanced',
      icon: TrendingUp,
      times: '5 Trainings/Day',
      earning: '$3',
      topRental: '$450/month',
      color: 'blue',
      description: 'Project 1 (After complete upgrade automatically)',
    },
    {
      name: 'Senior',
      icon: Zap,
      times: '5 Trainings/Day',
      earning: '$8',
      topRental: '$1200/month',
      color: 'emerald',
      description: 'Project 1 (After complete upgrade automatically)',
    },
    {
      name: 'Expert',
      icon: Award,
      times: '10 Trainings/Day',
      earning: '$10',
      topRental: '$3000/month',
      color: 'purple',
      description: 'Project 1 (After complete upgrade automatically)',
    },
    {
      name: 'Master',
      icon: Crown,
      times: '20 Trainings/Day',
      earning: '$10',
      topRental: '$6000/month',
      color: 'amber',
      description:
        'Monthly shares (Top 10% active Master members shares 40% of Mythic project profit)',
    },
  ];

  const globalFeatures = [
    {
      icon: Globe,
      title: 'Global Network',
      description: '150+ countries worldwide',
    },
    {
      icon: Users,
      title: 'Community Support',
      description: '24/7 community assistance',
    },
    {
      icon: Cpu,
      title: 'TOPS Integration',
      description: 'Seamless access',
    },
    {
      icon: Shield,
      title: 'Secure Platform',
      description: 'Enterprise-grade security',
    },
  ];

  const getColorClasses = (color) => {
    const colors = {
      indigo: {
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        border: 'border-indigo-200',
        icon: 'bg-indigo-100 text-indigo-600',
      },
      slate: {
        bg: 'bg-slate-50',
        text: 'text-slate-700',
        border: 'border-slate-200',
        icon: 'bg-slate-100 text-slate-600',
      },
      blue: {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        icon: 'bg-blue-100 text-blue-600',
      },
      emerald: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        icon: 'bg-emerald-100 text-emerald-600',
      },
      purple: {
        bg: 'bg-purple-50',
        text: 'text-purple-700',
        border: 'border-purple-200',
        icon: 'bg-purple-100 text-purple-600',
      },
      amber: {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        icon: 'bg-amber-100 text-amber-600',
      },
    };
    return colors[color];
  };

  return (
    <section className='bg-gray-50 py-16'>
      <div className='max-w-7xl mx-auto px-2 sm:px-4 lg:px-6'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
          <div className='space-y-6 p-2 md:p-5'>
            <div>
              <h2 className='text-3xl md:text-4xl font-medium text-gray-900 mb-4 tracking-tight'>
                Level Up Your <span className='font-bold'>AI Journey</span>
              </h2>
              <p className='text-md text-gray-600 leading-relaxed mb-6'>
                Progress through our comprehensive tier system designed to
                maximize your earning potential and unlock exclusive AI
                cooperation opportunities.
              </p>
            </div>

            <div>
              <h3 className='text-xl font-semibold text-gray-900 mb-6'>
                Platform Features
              </h3>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
                {globalFeatures.map((feature, index) => {
                  const IconComponent = feature.icon;
                  return (
                    <div key={index} className='flex items-start space-x-4'>
                      <div className='w-10 h-10 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center flex-shrink-0'>
                        <IconComponent className='w-5 h-5 text-blue-600' />
                      </div>
                      <div>
                        <h4 className='font-medium text-gray-900 mb-1'>
                          {feature.title}
                        </h4>
                        <p className='text-sm text-gray-600 leading-relaxed'>
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className='space-y-3 p-2 md:p-5'>
            {levels.map((level, index) => {
              const IconComponent = level.icon;
              const isExpanded = expandedLevel === index;
              const colorClasses = getColorClasses(level.color);

              return (
                <div
                  key={index}
                  className='bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden'
                >
                  <button
                    onClick={() => setExpandedLevel(isExpanded ? null : index)}
                    className='w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors duration-200'
                  >
                    <div className='flex items-center space-x-3'>
                      <div
                        className={`w-8 h-8 rounded-lg ${colorClasses.icon} flex items-center justify-center`}
                      >
                        <IconComponent className='w-4 h-4' />
                      </div>
                      <div className='text-left'>
                        <h4 className='text-sm font-semibold text-gray-900'>
                          {level.name}
                        </h4>
                        <p className='text-xs text-gray-500'>
                          Level {index + 1}
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center space-x-3'>
                      <div className='text-right'>
                        <div className='text-xs font-medium text-gray-900'>
                          {level.earning}
                        </div>
                        <div className='text-xs text-gray-500'>per task</div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  <div
                    className={`transition-all duration-300 ease-in-out ${
                      isExpanded ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
                    } overflow-hidden`}
                  >
                    <div className={`p-4 pt-0 border-t border-gray-100 mb-2`}>
                      <div className='grid grid-cols-3 gap-4 mb-5 mt-4'>
                        <div className='text-center'>
                          <div className='text-xs text-gray-600 mb-1'>
                            Daily Limit
                          </div>
                          <div className='text-sm text-gray-600 font-medium'>
                            {level.times}
                          </div>
                        </div>
                        <div className='text-center'>
                          <div className='text-xs text-gray-600 mb-1'>
                            Per Task
                          </div>
                          <div className='text-sm text-gray-600 font-medium'>
                            {level.earning}
                          </div>
                        </div>
                        <div className='text-center'>
                          <div className='text-xs text-gray-600 mb-1'>
                            Market
                          </div>
                          <div className='text-sm text-gray-600 font-medium'>
                            {level.topRental}
                          </div>
                        </div>
                      </div>

                      <p className='text-xs text-gray-600 mb-3'>
                        {level.description}
                      </p>

                      <button
                        className={`w-full px-3 py-2 ${colorClasses.icon} rounded-md text-xs font-medium hover:opacity-80 transition-opacity`}
                      >
                        Upgrade to next Level
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default VipLevelStatement;

'use client';
import { Users, MessageSquare, Network, Globe, Boxes } from 'lucide-react';
import Link from 'next/link';

export default function Collaboration() {
  return (
    <section className='relative py-16 overflow-hidden mb-20 md:mb-0'>
      <div
        className='absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10'
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?q=80&w=2074&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')`,
        }}
      />

      <div className='absolute inset-0 bg-gradient-to-r from-blue-900/80 via-indigo-900/70 to-purple-900/80' />
      <div className='relative z-10 max-w-7xl mx-auto sm:px-6 lg:px-8'>
        <div className='grid md:grid-cols-2 gap-12 items-center'>
          <div className='text-white'>
            <div className='inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6'>
              <Globe className='w-4 h-4 mr-2' />
              <span className='text-sm font-medium'>
                Global AI-Driven Market Computing Network
              </span>
            </div>

            <p className='text-blue-100 font-medium text-xl mb-8 leading-relaxed'>
              Access global AI automation insights and applications, leveraging
              computing power rentals and exclusive technologies to participate
              in cutting-edge intelligent profit projects.
            </p>

            <div className='space-y-4'>
              {[
                {
                  icon: Users,
                  text: '50K+ Global Contributors',
                  desc: 'Active community worldwide',
                },
                {
                  icon: MessageSquare,
                  text: 'Real-time Communication',
                  desc: 'Instant project coordination',
                },
                {
                  icon: Network,
                  text: 'Smart Project Matching',
                  desc: 'AI-powered collaboration',
                },
              ].map((item, index) => {
                const IconComponent = item.icon;
                return (
                  <div key={index} className='flex items-start space-x-4'>
                    <div className='w-10 h-10 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/20'>
                      <IconComponent className='w-5 h-5' />
                    </div>
                    <div>
                      <div className='font-medium mb-1'>{item.text}</div>
                      <div className='text-sm text-blue-200'>{item.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className='mt-8'>
              <Link
                href='/contact'
                className='inline-flex items-center px-6 py-1.5 bg-white text-gray-800 font-medium rounded-full hover:bg-gray-100 transition-colors duration-300 shadow-lg'
              >
                Join Global Network
                <Boxes className='ml-2 w-4 h-4' />
              </Link>
            </div>
          </div>

          <div className='relative'>
            <div className='relative w-full h-80 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 flex items-center justify-center'>
              <div className='relative'>
                <div className='w-32 h-32 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20'>
                  <Globe className='w-16 h-16 text-white/80' />
                </div>{' '}
                <div className='absolute inset-0 rounded-full border-2 border-white/20 animate-ping' />
                <div className='absolute inset-0 rounded-full border border-white/10 animate-pulse' />
              </div>

              <div className='absolute top-8 left-8 w-3 h-3 bg-blue-400 rounded-full animate-pulse' />
              <div className='absolute top-16 right-12 w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-300' />
              <div className='absolute bottom-12 left-16 w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-700' />
              <div className='absolute bottom-8 right-8 w-3 h-3 bg-cyan-400 rounded-full animate-pulse delay-500' />
            </div>

            <div className='absolute -bottom-6 -left-6 bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20'>
              <div className='text-2xl font-bold text-white'>150+</div>
              <div className='text-xs text-blue-200'>Countries</div>
            </div>

            <div className='absolute -top-6 -right-6 bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20'>
              <div className='text-2xl font-bold text-white'>24/7</div>
              <div className='text-xs text-blue-200'>Active</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

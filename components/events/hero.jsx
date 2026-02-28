import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import StatCard from './statCard';

export default function EventHero({ slides, activeSlide, setActiveSlide }) {
  return (
    <div className='relative overflow-hidden'>
      <div
        className='flex transition-transform duration-300 ease-in-out'
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div key={index} className='w-full flex-shrink-0'>
            <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16'>
              <div className='flex flex-col lg:flex-row items-center gap-8 xl:gap-12'>
                <div className='lg:w-1/2 text-center lg:text-left'>
                  <h2 className='text-2xl md:text-3xl font-bold text-gray-800 mb-4'>
                    {slide.title}
                  </h2>
                  <p className='text-lg text-indigo-600 font-medium mb-6'>
                    {slide.subtitle}
                  </p>
                  <div className='bg-indigo-100 p-6 rounded-md mb-8 border border-indigo-100'>
                    <p className='text-xl md:text-3xl font-bold text-gray-800'>
                      {slide.content}
                    </p>
                  </div>

                  <div className='grid grid-cols-3 gap-4 mb-8 max-w-md mx-auto lg:mx-0'>
                    <StatCard
                      value={slide.stats.investors.toLocaleString()}
                      label='Current Investors'
                      color='indigo'
                    />
                    <StatCard
                      value={slide.stats.avgReturn}
                      label='Avg. Return'
                      color='green'
                    />
                    <StatCard
                      value={`${slide.stats.spotsLeft} left`}
                      label='Limited Spots'
                      color='amber'
                    />
                  </div>

                  <div className='flex flex-col sm:flex-row gap-4 justify-center lg:justify-start'>
                    <Link
                      href='#'
                      className='bg-indigo-500 text-white px-6 py-2 rounded-md text-md font-medium shadow-md hover:shadow-lg transition-all'
                    >
                      Plan Your Profit
                    </Link>
                    <Link
                      href='/customer-services'
                      className='border-1 border-indigo-600 text-indigo-600 px-6 py-2 rounded-md text-md font-medium transition-colors'
                    >
                      Contact Customer Service
                    </Link>
                  </div>
                </div>

                <div className='lg:w-1/2 mt-8 lg:mt-0'>
                  <div className='relative rounded-md overflow-hidden shadow-lg h-80 md:h-96 w-full'>
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      width={500}
                      height={500}
                      className='w-full h-full object-cover'
                      priority
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6'>
                      <div className='text-white'>
                        <p className='text-sm font-medium'>
                          Featured Investment
                        </p>
                        <h3 className='text-xl font-bold mt-1'>
                          {slide.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className='absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 mt:5 md:mt-0'>
        {slides.map((_, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === activeSlide ? 'bg-indigo-600' : 'bg-gray-300'
            }`}
            onClick={() => setActiveSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

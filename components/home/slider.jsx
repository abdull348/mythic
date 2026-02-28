'use client';
import { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

const Slider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const sliderData = [
    {
      title: 'EMPOWERING GLOBAL AI Investments',
      subtitle: 'OUR MISSION',
      description:
        'To empower people worldwide to contribute to and benefit from AI progress through seamless collaboration, language translation, and content summarization.',
      cta: 'Join the AI Revolution',
      image:
        'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
      title: 'THE MOST TRUSTED AI PLATFORM',
      subtitle: 'OUR VISION',
      description:
        "To be the world's most trusted platform for AI training and human-in-the-loop collaboration, where intelligence meets innovation.",
      cta: 'Discover Projects',
      image:
        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=2065&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
      title: 'RENT TOPS, EARN REWARDS',
      subtitle: 'COMPUTING POWER',
      description:
        'Access cutting-edge computing power through TOPS rental. Complete AI projects efficiently and earn substantial rewards with guaranteed payback.',
      cta: 'Start Earning',
      image:
        'https://images.unsplash.com/photo-1569705460033-cfaa4bf9f822?q=80&w=1037&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
      title: 'LEVEL UP, UNLOCK POTENTIAL',
      subtitle: 'GROWTH SYSTEM',
      description:
        'Progress through skill levels to access more profitable AI cooperation opportunities. From translations to advanced AI projects - your journey, your success.',
      cta: 'Level Up Now',
      image:
        'https://images.unsplash.com/photo-1559136555-9303baea8ebd?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) =>
        prev === sliderData.length - 1 ? 0 : prev + 1
      );
    }, 6000);
    return () => clearInterval(interval);
  }, [sliderData.length]);

  return (
    <div className='relative w-full h-screen overflow-hidden'>
      <div className='relative w-full h-full'>
        {sliderData.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
          >
            <div
              className='absolute inset-0 bg-cover bg-center bg-no-repeat'
              style={{
                backgroundImage: `url(${slide.image})`,
              }}
            />

            <div className='absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/70 to-transparent' />
            <div className='relative z-10 h-full flex items-center'>
              <div className='max-w-7xl mx-auto px-3 sm:px-8 lg:px-12 w-full'>
                <div className='max-w-2xl'>
                  <div className='inline-flex items-center px-3 py-1.5 rounded-full border border-blue-400/50 bg-blue-500/10 backdrop-blur-sm mb-4'>
                    <span className='text-blue-300 text-xs font-semibold tracking-wide uppercase'>
                      {slide.subtitle}
                    </span>
                  </div>

                  <h1 className='text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-4 leading-tight'>
                    {slide.title}
                  </h1>

                  <p className='text-lg sm:text-xl text-gray-300 mb-6 leading-relaxed max-w-xl'>
                    {slide.description}
                  </p>

                  <Link
                    href='/contact'
                    className='inline-flex items-center px-6 py-1.5 bg-white text-gray-900 font-medium rounded-full hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1'
                  >
                    {slide.cta}
                    <ChevronRight className='ml-2 w-5 h-5 transition-transform group-hover:translate-x-1' />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={() =>
            setCurrentSlide(
              currentSlide === 0 ? sliderData.length - 1 : currentSlide - 1
            )
          }
          className='hidden sm:block absolute left-6 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300'
        >
          <ChevronLeft className='w-5 h-5' />
        </button>

        <button
          onClick={() =>
            setCurrentSlide(
              currentSlide === sliderData.length - 1 ? 0 : currentSlide + 1
            )
          }
          className='hidden sm:block absolute right-6 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300'
        >
          <ChevronRight className='w-5 h-5' />
        </button>
      </div>
    </div>
  );
};

export default Slider;

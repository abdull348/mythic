'use client';
import React, { useState } from 'react';
import {
  EventHero,
  AboutMythicSection,
  ValuePropositionSection,
} from '@/components/events';
import Hero from '@/components/shared/HeroSection';

export default function EventPage() {
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      title: '13th Anniversary Offer',
      subtitle: 'SHART INVESTING OFFER',
      content: 'INVEST $13,000 GET PROFIT UPTO 50%',
      stats: {
        investors: 1248,
        avgReturn: '47.8%',
        spotsLeft: 83,
      },
      image: '/anniversary.jpg',
    },
    {
      title: 'Special Bonus',
      subtitle: 'LIMITED TIME OFFER',
      content: 'EXTRA 5% PROFIT ON FIRST INVESTMENT',
      stats: {
        investors: 892,
        avgReturn: '52.1%',
        spotsLeft: 42,
      },
      image: '/bonus.jpg',
    },
  ];

  return (
    <>
      <Hero
        image='https://images.unsplash.com/photo-1643759543584-fb6f448d42d4?q=80&w=1172&auto=format&fit=crop'
        title='Connect, Learn & Innovate'
        subtitle='Explore AI-focused events bringing together researchers, developers, and innovators to exchange ideas and build the future of intelligent systems.'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <AboutMythicSection />
      <EventHero
        slides={slides}
        activeSlide={activeSlide}
        setActiveSlide={setActiveSlide}
      />
      <ValuePropositionSection />
    </>
  );
}

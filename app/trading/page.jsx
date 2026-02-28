'use client';
import Hero from '@/components/shared/HeroSection';
import TradingModelInfo from '@/components/tradingmodel/TradingModelInfo';
import TradingModeInfoGrid from '@/components/tradingmodel/TradingModelInfoGrid';

export default function TradingMode() {
  return (
    <div className='min-h-screen'>
      <Hero
        image='https://images.unsplash.com/photo-1605792657660-596af9009e82?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1102'
        title='AI-Driven Trading Models'
        subtitle='Empowering smarter investment decisions through AI automation, data-driven insights, and adaptive trading strategies built for the evolving financial landscape.'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 '>
        <TradingModeInfoGrid />
        <TradingModelInfo />
      </div>
    </div>
  );
}

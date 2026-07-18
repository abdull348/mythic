// // app/tradingmodel/[tradingname]/page.jsx
// import { notFound } from 'next/navigation';
// import ModelDashboard from '@/components/tradingmodel/ModelDashboard';
// import { getMockTradingModel } from '@/components/tradingmodel/mockTradingModels';
// import Hero from '@/components/shared/HeroSection';

// // TODO: Replace mock data with real backend API integration.
// // Currently uses getMockTradingModel() for testing purpose.
// // Later should fetch data from /api/tradingmodel/[tradingname].

// export default function TradingModelPage({ params }) {
//   const { tradingname } = params;
//   const model = getMockTradingModel(tradingname);

//   if (!model) return notFound();

//   return (
//     <div className='min-h-screen'>
//       <Hero
//         image='https://images.unsplash.com/photo-1605792657660-596af9009e82?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1102'
//         title='AI-Driven Trading Models'
//         subtitle='Empowering smarter investment decisions through AI automation, data-driven insights, and adaptive trading strategies built for the evolving financial landscape.'
//         height='h-[32vh]'
//         overlayOpacity={0.65}
//       />
//       <ModelDashboard model={model} />;
//     </div>
//   );
// }

import ModelDashboard from '@/components/tradingmodel/ModelDashboard';
import Hero from '@/components/shared/HeroSection';
import RequireAuth from '@/components/shared/RequireAuth';

export default async function TradingModelPage({ params }) {
  const { slug } = await params;

  return (
    <RequireAuth>
      <div className='min-h-screen'>
        <Hero
          image='https://images.unsplash.com/photo-1605792657660-596af9009e82?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1102'
          title='AI-Driven Trading Models'
          subtitle='Empowering smarter investment decisions through AI automation, data-driven insights, and adaptive trading strategies built for the evolving financial landscape.'
          height='h-[32vh]'
          overlayOpacity={0.65}
        />
        <ModelDashboard slug={slug} />
      </div>
    </RequireAuth>
  );
}

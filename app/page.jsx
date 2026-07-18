'use client';
import {
  Slider,
  FeatureCardGrid,
  WorkLicense,
  Platform,
  Collaboration,
  VipLevelStatement,
} from '@/components/home';
import MasterTierBenefits from '@/components/home/MasterTierBenefits';

export default function Dashboard() {
  return (
    <div className='min-h-screen bg-gray-50 flex flex-col'>
      <main className='flex-1'>
        <Slider />
        <FeatureCardGrid />
        <WorkLicense />
        <Platform />
        <MasterTierBenefits />
        <VipLevelStatement />
        <Collaboration />
      </main>
    </div>
  );
}

'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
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
  const router = useRouter();

  const { user, token } = useSelector((state) => state.user);
  useEffect(() => {
    if (!user) {
      router.push('/signin');
    }
  }, [user, router]);
  return (
    <>
      {user && (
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
      )}
    </>
  );
}

'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import TradingModeInfoCard from './TradingModeInfoCard';
import WalletBalance from '@/components/profile/walletBalance';
import { useSelector } from 'react-redux';

export default function TradingModeInfoGrid() {
  const [tradingModels, setTradingModels] = useState([]);
  const [usdtBalance, setUsdtBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  const { user } = useSelector((state) => state.user);

  async function fetchTradingModels() {
    if (!user?.email) return;

    try {
      setLoading(true);
      const res = await fetch('/api/trading-model/get', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`, // 🔹 Added user email header
        },
        cache: 'no-store',
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setTradingModels(data.tradingModels || []);
        setUsdtBalance(data.usdtBalance || 0);
      } else {
        console.error('Error fetching trading models:', data.error);
      }
    } catch (err) {
      console.error('❌ API fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTradingModels();
  }, [user?.email]);

  // ✅ Refetch when navigating to trading page (handles navigation back)
  useEffect(() => {
    if (pathname === '/trading' && user?.email) {
      fetchTradingModels();
    }
  }, [pathname, user?.email]);

  // ✅ Also refetch when page becomes visible (handles tab switching)
  useEffect(() => {
    let refetchTimeout;

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        pathname === '/trading' &&
        user?.email
      ) {
        // Debounce to avoid multiple rapid refetches
        clearTimeout(refetchTimeout);
        refetchTimeout = setTimeout(() => {
          fetchTradingModels();
        }, 300);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearTimeout(refetchTimeout);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pathname, user?.email]);

  // 🔹 Refresh data after join request
  function handleAccept(tradingname) {
    setTimeout(() => {
      fetchTradingModels();
    }, 500);
  }

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6 mt-5 md:mt-2'>
      <Link href='/profile' tab='wallet' className='block'>
        <WalletBalance />
      </Link>
      <div className='flex flex-col gap-8 mb-16'>
        {loading && (
          <p className='text-center text-gray-500'>Loading models...</p>
        )}

        {!loading && tradingModels?.length > 0
          ? tradingModels.map((info) => (
              <TradingModeInfoCard
                tradingId={info?._id}
                key={info.tradingName}
                tradingname={info.tradingName}
                time={info.time}
                leverage={info.leverage}
                epr={info.EPR}
                amount={info.amount}
                eligibility={info.eligibility}
                status={info.status || 'available'}
                proceedDisabled={info.proceedDisabled}
                onAccept={() => handleAccept(info.tradingName)}
              />
            ))
          : !loading && (
              <p className='text-center text-gray-500'>
                No trading models available.
              </p>
            )}
      </div>
    </div>
  );
}

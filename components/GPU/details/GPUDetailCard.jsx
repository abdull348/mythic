import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import QuantitySelector from './QuantitySelector';
import WalletBalance from '../GPUWallet';
import Hero from '@/components/shared/HeroSection';

export default function GPUDetailCard({ gpu }) {
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const { totalTrainingsCompleted, requiredTrainings, user } = useSelector(
    (state) => state.user
  );

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);

        const res = await fetch('/api/transactions', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });

        if (!res.ok) throw new Error('Failed to fetch transactions');

        const data = await res.json();
        const totalFromTransactions = data.transactions?.reduce((acc, tx) => {
          if (tx.status !== 'completed') return acc;

          if (tx.transactionType === 'deposit' && tx.deposit) {
            return acc + (tx.deposit.amount || 0);
          }

          if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
            return acc - (tx.withdrawal.amount || 0);
          }

          if (tx.transactionType === 'reward') {
            return acc + (tx.reward || 0);
          }

          if (tx.transactionType === 'purchase') {
            return acc - tx.purchase || 0;
          }

          if (tx.transactionType === 'account_setup_reward') {
            return acc + (tx.reward || 0);
          }

          return acc;
        }, 0);

        const totalReward =
          totalFromTransactions + (data.totalAssessmentReward || 0);

        setWalletBalance(totalReward);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.email) {
      fetchTransactions();
    }
  }, [user?.email]);

  return (
    <>
      <Hero
        image='https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=1170&auto=format&fit=crop'
        title='Rent High-Performance GPUs'
        subtitle='Accelerate your projects with Mythic GPU Cloud'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <div className='bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden'>
        <WalletBalance balance={walletBalance} loading={loading} />

        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid md:grid-cols-2 gap-8 p-4 md:p-8'>
          <div className='space-y-4'>
            <div className='bg-gray-50 rounded-lg p-3 md:p-8 border border-gray-200'>
              <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                Select Duration & Quantity
              </h3>
              <QuantitySelector
                key={gpu._id}
                pricingOptions={gpu.pricingOptions}
                gpuId={gpu._id}
                tier={gpu?.tier || ''}
              />
            </div>
            <div className='self-end mt-auto'>
              <div className='w-24 h-24 bg-gray-100 rounded-lg overflow-hidden shadow-sm border border-gray-200'>
                <img
                  src={gpu?.imageUrl || '/gpu.webp'}
                  alt={gpu?.name}
                  className='w-full h-21 object-cover'
                />
              </div>
            </div>
          </div>

          <div className='flex flex-col space-y-6 p-0 md:p-6'>
            <div>
              <h2 className='text-xl md:text-2xl font-bold text-gray-900'>
                {gpu?.name}
              </h2>
              <div className='inline-block mt-2 px-4 py-1 rounded-full bg-indigo-50'>
                <span className='text-xs font-bold text-indigo-700 uppercase tracking-wider'>
                  {gpu?.brand}
                </span>
              </div>

              <div className='mt-5 mb-20 md:mb-0 space-y-3 text-gray-700'>
                <p>
                  <span className='font-semibold text-gray-800'>
                    Computing Power:
                  </span>{' '}
                  {gpu.computePower} TOPS
                </p>

                {/* <p
                className={`flex items-center gap-1.5 text-sm font-medium ${
                  gpu?.freeTierUnlocked ? 'text-yellow-600' : 'text-gray-600'
                }`}
              >
                {gpu?.freeTierUnlocked ? (
                  <>
                    <CheckCircle className='h-4 w-4 text-yellow-500' />
                    <span>Free Tier: Unlocked</span>
                  </>
                ) : (
                  <>
                    <Lock className='h-4 w-4 text-gray-400' />
                    <span>Free Tier: Locked</span>
                  </>
                )}
              </p> */}

                <hr className='my-2 border-t border-gray-100' />

                <p className='text-gray-700 leading-relaxed'>
                  {gpu?.description || 'No description available.'}
                </p>

                {gpu?.features && gpu.features.length > 0 && (
                  <div className='mt-3'>
                    <p className='font-semibold text-gray-800 mb-1.5'>
                      Features:
                    </p>
                    <ul className='list-disc list-inside space-y-1 text-gray-600 text-sm'>
                      {gpu.features.map((feature, index) => (
                        <li key={index} className='ml-1'>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

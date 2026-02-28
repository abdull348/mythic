import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import GPUListing from './GPUListing';
import WalletBalance from './GPUWallet';
import Hero from '../shared/HeroSection';

export default function GPUManagement() {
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
    <div className='relative'>
      <>
        <Hero
          image='https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=1170&auto=format&fit=crop'
          title='Rent High-Performance GPUs'
          subtitle='Accelerate your projects with Mythic GPU Cloud'
          height='h-[32vh]'
          overlayOpacity={0.65}
        />
        <WalletBalance balance={walletBalance} loading={loading} />
        <div className='py-8 md:mt-16 mb-10 md:mb-16'>
          <GPUListing />
        </div>
      </>
    </div>
  );
}

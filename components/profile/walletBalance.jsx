import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Coins, CreditCard } from 'lucide-react';

const WalletBalance = () => {
  const [walletBalance, setWalletBalance] = useState(0);
  const [coinBalance, setCoinBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchWalletData = async () => {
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

        const coinsRes = await fetch('/api/coin', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });

        if (!coinsRes.ok) throw new Error('Failed to fetch coins');

        const coinsData = await coinsRes.json();
        setCoinBalance(coinsData.coins || 0);
      } catch (error) {
        console.error('Error fetching wallet data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.email) {
      fetchWalletData();
    }
  }, [user?.email]);

  return (
    <div className='bg-gradient-to-r from-indigo-500 to-blue-400 text-white rounded-xl p-4 md:p-6 mb-8 shadow-lg'>
      <div className='flex justify-between items-start mb-6'>
        <div>
          <h3 className='text-sm font-medium opacity-90 mb-1'>
            Wallet Balance
          </h3>
          <div className='flex items-baseline'>
            <span className='text-3xl font-bold'>
              {loading ? 'Loading..' : walletBalance.toFixed(2)}
            </span>
            <span className='ml-2 text-lg'>USDT</span>
          </div>
        </div>
        <CreditCard className='h-10 w-10 opacity-90' />
      </div>

      <div className='flex justify-between items-center bg-white/20 backdrop-blur-sm rounded-lg p-2 md:p-4 border border-white/30'>
        <div className='flex items-center'>
          <div className='bg-yellow-400 rounded-full p-2 mr-3'>
            <Coins className='h-5 w-5 text-yellow-700' />
          </div>
          <div>
            <h4 className='text-sm font-medium opacity-90'>Coin Balance</h4>
            <div className='flex items-baseline'>
              <span className='text-xl font-bold'>
                {loading ? 'Loading..' : coinBalance}
              </span>
              <span className='ml-1 text-sm opacity-90'>Coins</span>
            </div>
          </div>
        </div>
        <button className='bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded-md text-sm font-medium transition-colors'>
          Earn More
        </button>
      </div>
    </div>
  );
};

export default WalletBalance;

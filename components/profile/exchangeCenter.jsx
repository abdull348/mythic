import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  ArrowRightLeft,
  Coins,
  Sparkles,
  CheckCircle,
  DollarSign,
  Replace,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ExchangeCenter = () => {
  const { user } = useSelector((state) => state.user);
  const [trainingCoins, setTrainingCoins] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [coinsAmount, setCoinsAmount] = useState('');
  const [usdtAmount, setUsdtAmount] = useState(0);
  const [conversionRate, setConversionRate] = useState(1);
  const [isConverting, setIsConverting] = useState(false);

  const getConversionRateByLevel = (level) => {
    if (!level) {
      return 1;
    }

    switch (level.toLowerCase()) {
      case 'intern':
        return 1;
      case 'junior':
        return 3;
      case 'advanced':
        return 5;
      case 'senior':
        return 7;
      case 'expert':
        return 9;
      case 'master':
        return 11;
      default:
        return 1;
    }
  };

  const fetchCoins = async () => {
    try {
      const res = await fetch('/api/coin', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch coins');

      const data = await res.json();
      setTrainingCoins(data.coins || 0);
    } catch (error) {
      console.error('❌ Error fetching coins:', error);
    }
  };

  const fetchWalletData = async () => {
    try {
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
          return acc - (tx.purchase || 0);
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
      console.error('❌ Error fetching wallet data:', error);
    }
  };

  useEffect(() => {
    if (user?.level) {
      const rate = getConversionRateByLevel(user.level);
      setConversionRate(rate);
    } else {
      setConversionRate(1);
    }
  }, [user]);

  useEffect(() => {
    fetchCoins();
    fetchWalletData();
  }, []);

  useEffect(() => {
    if (coinsAmount && !isNaN(coinsAmount)) {
      const calculatedUSDT = parseFloat(coinsAmount) * conversionRate;
      setUsdtAmount(calculatedUSDT);
    } else {
      setUsdtAmount(0);
    }
  }, [coinsAmount, conversionRate]);

  const handleCoinsChange = (e) => {
    const value = e.target.value;
    if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
      setCoinsAmount(value);
    }
  };

  const setMaxCoins = () => {
    setCoinsAmount(trainingCoins.toString());
  };

  const handleExchange = async () => {
    if (!coinsAmount || parseFloat(coinsAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(coinsAmount) > trainingCoins) {
      toast.error('Insufficient training coins');
      return;
    }

    setIsConverting(true);

    try {
      const response = await fetch('/api/coin/exchange', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          coinsAmount: parseFloat(coinsAmount),
          usdtAmount,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(
          <div className='flex items-center gap-2'>
            <CheckCircle className='h-5 w-5 text-green-500' />
            <span>
              Exchange request sent! {coinsAmount} coins →{' '}
              {usdtAmount.toFixed(2)} USDT
            </span>
          </div>,
          { duration: 4000, icon: '🔄' }
        );

        setCoinsAmount('');
        setUsdtAmount(0);
        fetchCoins();
        fetchWalletData();
      } else {
        toast.error(data.error || 'Exchange failed');
      }
    } catch (error) {
      toast.error('Failed to process exchange request');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6'>
      <div className='relative mb-8'>
        <div className='absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur-xl opacity-20'></div>
        <div className='relative bg-gradient-to-br from-gray-800 to-gray-700 rounded-2xl p-4 md:p-6 border border-gray-700'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-lg'>
              <Replace className='h-6 w-6 text-white' />
            </div>
            <div>
              <h1 className='text-xl font-bold text-white'>Exchange Center</h1>
              <p className='text-gray-300 text-sm mt-1'>
                Convert your Training Coins to USDT
              </p>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
            <div className='bg-gradient-to-r from-amber-500 to-yellow-500 rounded-xl p-4 text-white'>
              <div className='flex items-center gap-2 mb-2'>
                <Coins className='h-5 w-5' />
                <span className='font-semibold'>Training Coins</span>
              </div>
              <p className='text-2xl font-bold'>
                {trainingCoins.toLocaleString()}
              </p>
              <p className='text-amber-100 text-sm'>Available for exchange</p>
            </div>

            <div className='bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-4 text-white'>
              <div className='flex items-center gap-2 mb-2'>
                <DollarSign className='h-5 w-5' />
                <span className='font-semibold'>Wallet Balance</span>
              </div>
              <p className='text-2xl font-bold'>{walletBalance}</p>
              <p className='text-blue-100 text-sm'>USDT</p>
            </div>
          </div>
        </div>
      </div>

      <div className='bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-200 mb-8'>
        <div className='flex items-center gap-2 mb-6'>
          <Sparkles className='h-5 w-5 text-purple-500' />
          <h2 className='text-xl font-bold text-gray-800'>Quick Exchange</h2>
        </div>

        <div className='mb-6'>
          <div className='flex flex-col md:flex-row items-center gap-2 md:gap-4'>
            <div className='w-full md:w-2.5/5'>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                From - Training Coins
              </label>
              <div className='relative'>
                <input
                  type='number'
                  value={coinsAmount}
                  onChange={handleCoinsChange}
                  placeholder='0.00'
                  min='1'
                  className='w-full p-2 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                />
                <div className='absolute right-6 top-1/2 transform -translate-y-1/2'>
                  <span className='text-gray-500 font-normal'>Coins</span>
                </div>
              </div>
              <div className='flex justify-between text-xs text-gray-500 mt-2'>
                <span>Available: {trainingCoins.toLocaleString()} coins</span>
                <span>Min: 1 coin</span>
              </div>
            </div>

            <div className='shrink-0 flex justify-center py-2'>
              <ArrowRightLeft className='h-5 w-5 text-gray-500' />
            </div>

            <div className='w-full md:w-2.5/5'>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                To - USDT
              </label>
              <div className='relative'>
                <input
                  type='number'
                  value={usdtAmount.toFixed(2)}
                  readOnly
                  className='w-full p-2 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                />
                <div className='absolute right-3 top-1/2 transform -translate-y-1/2'>
                  <span className='text-gray-500 font-normal'>USDT</span>
                </div>
              </div>
              <div className='text-xs text-gray-500 mt-2 text-right'>
                <span>Rate: 1 Coin = {conversionRate} USDT</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleExchange}
          disabled={
            isConverting || !coinsAmount || parseFloat(coinsAmount) <= 0
          }
          className={`w-full py-2 px-6 rounded-md font-medium bg-gradient-to-r from-blue-600 to-purple-600 transition-all ${
            isConverting || !coinsAmount || parseFloat(coinsAmount) <= 0
              ? 'cursor-not-allowed'
              : 'hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform'
          }`}
        >
          {isConverting ? (
            <div className='flex items-center justify-center gap-2'>
              <div className='h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin'></div>
              Processing Exchange...
            </div>
          ) : (
            'Exchange Now'
          )}
        </button>

        <div className='mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200'>
          <div className='flex items-start gap-3'>
            <div className='p-1 bg-blue-100 rounded-lg mt-0.5'>
              <Sparkles className='h-4 w-4 text-blue-600' />
            </div>
            <div>
              <h4 className='font-semibold text-blue-900 mb-1'>
                Exchange Process
              </h4>
              <p className='text-blue-700 text-sm'>
                Your exchange request will be sent for admin approval. Once
                approved, your Training Coins will be deducted and USDT will be
                credited to your wallet. This process usually takes 1-2 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExchangeCenter;

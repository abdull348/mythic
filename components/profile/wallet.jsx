import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ArrowDown, ArrowUp, Gift } from 'lucide-react';
import WalletBalance from './walletBalance';
import { useProfileTab } from '@/components/profile/profileTab';

const WalletTab = () => {
  const { user } = useSelector((state) => state.user);
  const { setActiveTab } = useProfileTab();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/transactions', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch transactions');

      const data = await res.json();
      const rawTxs = Array.isArray(data?.transactions) ? data.transactions : [];
      const formatted = rawTxs.map((tx) => ({
        id: tx._id,
        type: tx.transactionType,
        amount:
          tx.deposit?.amount ||
          tx.withdrawal?.amount ||
          tx.reward ||
          tx.purchase ||
          0,
        description: generateDescription(tx),
        date: new Date(tx.createdAt)
          .toLocaleString('en-GB', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
          .replace(',', ''),
      }));

      setTransactions(formatted);
    } catch (error) {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const generateDescription = (tx) => {
    switch (tx.transactionType) {
      case 'reward':
      case 'account_setup_reward':
        return 'Reward credited to wallet';
      case 'deposit':
        return tx.forwardAddress
          ? 'Bank transfer deposit'
          : `Deposit via ${tx.deposit?.network || 'network'}`;
      case 'withdrawal':
        return 'Withdrawal to your account';
      case 'purchase':
        return 'Service purchased';
      default:
        return 'Transaction';
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit':
        return <ArrowDown className='h-5 w-5 text-green-500' />;
      case 'withdrawal':
        return <ArrowUp className='h-5 w-5 text-red-500' />;
      case 'reward':
      case 'account_setup_reward':
        return <Gift className='h-5 w-5 text-amber-500' />;
      default:
        return <Gift className='h-5 w-5 text-gray-500' />;
    }
  };

  const getTransactionColor = (type) => {
    switch (type) {
      case 'deposit':
        return 'bg-green-100 text-green-800';
      case 'withdrawal':
        return 'bg-red-100 text-red-800';
      case 'reward':
      case 'account_setup_reward':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6'>
      <WalletBalance />

      <div className='flex gap-4 mb-6'>
        <button
          onClick={() => setActiveTab('deposit')}
          className='flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-md transition'
        >
          <ArrowDown className='h-5 w-5' />
          Deposit
        </button>
        <button
          onClick={() => setActiveTab('withdraw')}
          className='flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition'
        >
          <ArrowUp className='h-5 w-5' />
          Withdraw
        </button>
      </div>

      <div>
        <h3 className='text-lg text-gray-900 font-bold mb-4'>Wallet History</h3>
        <div className='space-y-3'>
          {loading ? (
            <div className='col-span-full py-8 text-center'>
              <div className='flex justify-center items-center gap-2'>
                <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                <span className='text-gray-600'>Loading wallet history..</span>
              </div>
            </div>
          ) : transactions.length === 0 ? (
            <div className='col-span-full py-10 text-center text-gray-500'>
              No Wallet available.
            </div>
          ) : (
            transactions.map((transaction) => (
              <div
                key={transaction.id}
                className='bg-white p-4 rounded-md shadow border border-gray-200 flex items-start'
              >
                <div className='mr-3 mt-1'>
                  {getTransactionIcon(transaction.type)}
                </div>
                <div className='flex-1'>
                  <div className='flex justify-between'>
                    <p className='font-medium text-gray-700'>
                      {transaction.description}
                    </p>
                    <p
                      className={`font-medium ${
                        transaction.type === 'deposit' ||
                        transaction.type === 'reward' ||
                        transaction.type === 'account_setup_reward'
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {transaction.type === 'deposit' ||
                      transaction.type === 'reward' ||
                      transaction.type === 'account_setup_reward'
                        ? '+'
                        : '-'}
                      {transaction.amount}$
                    </p>
                  </div>
                  <p className='text-sm text-gray-500 mt-1'>
                    {transaction.date}
                  </p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${getTransactionColor(
                      transaction.type
                    )}`}
                  >
                    {transaction.type}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletTab;

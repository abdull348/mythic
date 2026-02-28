import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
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

        const validTransactions = Array.isArray(data?.transactions)
          ? data.transactions
          : [];

        setTransactions(validTransactions);
      } catch (error) {
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [user.email]);

  const filteredTransactions = transactions.filter((transaction) => {
    if (activeFilter === 'all') return true;
    return transaction.transactionType === activeFilter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className='h-5 w-5 text-green-500' />;
      case 'processing':
        return <Clock className='h-5 w-5 text-blue-500' />;
      case 'pending':
        return <Clock className='h-5 w-5 text-amber-500' />;
      case 'failed':
        return <XCircle className='h-5 w-5 text-red-500' />;
      default:
        return <AlertCircle className='h-5 w-5 text-gray-500' />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-amber-100 text-amber-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6'>
      <div className='mb-0 md:mb-8 p-4 md:p-0'>
        <h1 className='text-2xl font-bold text-gray-900'>
          Transaction History
        </h1>
        <p className='text-gray-600'>
          View all your deposit and withdrawal transactions
        </p>
      </div>

      <div className='flex flex-wrap gap-2 mb-2 md:mb-6 p-4 md:p-0'>
        {['all', 'deposit', 'withdrawal'].map((type) => (
          <button
            key={type}
            onClick={() => setActiveFilter(type)}
            className={`px-4 py-2 rounded-md transition ${
              activeFilter === type
                ? 'bg-indigo-500 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {type === 'all'
              ? 'All Transactions'
              : type === 'deposit'
              ? 'Deposits'
              : 'Withdrawals'}
          </button>
        ))}
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {loading ? (
          <div className='col-span-full py-8 text-center'>
            <div className='flex justify-center items-center gap-2'>
              <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
              <span className='text-gray-600'>
                Loading transactions history..
              </span>
            </div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className='col-span-full py-10 text-center text-gray-500'>
            No transaction available.
          </div>
        ) : (
          filteredTransactions.map((transaction) => (
            <div
              key={transaction._id}
              className='bg-white rounded-md shadow-md overflow-hidden border border-gray-200 hover:shadow-md transition'
            >
              <div className='p-6'>
                <div className='flex justify-between items-start mb-4'>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-900 capitalize'>
                      {transaction.transactionType}
                    </h3>
                    <p className='text-sm text-gray-500'>{transaction._id}</p>
                  </div>
                  <div
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      transaction.status
                    )}`}
                  >
                    {getStatusIcon(transaction.status)}
                    <span className='ml-1 capitalize'>
                      {transaction.status}
                    </span>
                  </div>
                </div>

                <div className='space-y-3'>
                  <div className='flex justify-between'>
                    <span className='text-sm text-gray-500'>Amount</span>
                    <span className='text-sm font-medium text-gray-900'>
                      {transaction?.withdrawal?.amount ||
                        transaction?.deposit?.amount ||
                        transaction?.reward?.amount ||
                        '--'}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-sm text-gray-500'>Date & Time</span>
                    <span className='text-sm font-medium text-gray-900'>
                      {new Date(transaction.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {transaction?.withdrawal?.methodType && (
                    <div className='pt-3 border-t border-gray-200'>
                      <p className='text-sm text-gray-500 mb-1'>Method Type</p>
                      <p className='text-sm font-mono text-gray-800 break-all'>
                        {transaction.withdrawal.methodType}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {transaction.status === 'pending' && (
                <div className='bg-amber-50 px-6 py-3 border-t border-amber-200'>
                  <div className='flex items-center text-amber-800 text-sm'>
                    <Clock className='h-4 w-4 mr-2' />
                    <span>This transaction is pending confirmation</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;

import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import TransactionHeader from './transactionHeader';
import TransactionTable from './transactionTable';
import TransactionModal from './transactionModal';
import ConfirmDeleteModal from '../confirmDeleteModal';

export default function DebitManagement() {
  const { user } = useSelector((state) => state.user);
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch('/api/transactions', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
      });
      const data = await res.json();
      const formatted = data.transactions
        .filter((item) => item.transactionType === 'withdrawal')
        .map((item) => ({
          id: item._id,
          name: item.user?.name || 'Unknown',
          amount: item.withdrawal?.amount || 0,
          method: item.withdrawal?.methodType || '',
          status: item.status,
          type: item.transactionType,
          merchant: item.connectedMerchantName,
          date: new Date(item.createdAt).toLocaleString(),
        }));
      setTransactions(formatted);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [user.email]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleView = (tx) => {
    setSelectedTransaction(tx);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (tx) => {
    setTransactionToDelete(tx);
    setConfirmDelete(true);
  };

  const confirmDeleteTransaction = async () => {
    if (!transactionToDelete) return;

    try {
      const res = await fetch(
        `/api/transactions?del=${transactionToDelete.id}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        }
      );

      if (!res.ok) throw new Error('Failed to delete');

      fetchTransactions();
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setConfirmDelete(false);
      setTransactionToDelete(null);
    }
  };

  const filteredTransactions = transactions.filter((tx) =>
    [tx.name, tx.merchant, tx.id].some((val) =>
      val.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <div className='p-4 md:p-6'>
      <TransactionHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <TransactionTable
        transactions={filteredTransactions}
        onView={handleView}
        onDelete={handleDeleteClick}
        isLoading={loading}
      />
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transaction={selectedTransaction}
        refreshData={fetchTransactions}
      />
      <ConfirmDeleteModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={confirmDeleteTransaction}
      />
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import TransactionHeader from './transactionHeader';
import TransactionTable from './transactionTable';
import TransactionModal from './transactionModal';
import ConfirmDeleteModal from '../confirmDeleteModal';

export default function CreditManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.user);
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
        .filter((tx) => tx.transactionType === 'deposit')
        .map((tx) => ({
          id: tx._id,
          name: tx.user?.name || 'Unknown',
          amount: tx.deposit?.amount || 0,
          address: tx.deposit?.depositAddress || '',
          status: tx.status,
          receiptImageUrl: tx.receiptImageUrl,
          type: tx.transactionType,
          merchant: tx.connectedMerchantName,
          date: new Date(tx.createdAt).toLocaleString(),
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

  const handleView = (transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleExport = () => {
    alert('Exporting transactions...');
  };

  const filtered = transactions.filter(
    (tx) =>
      tx.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  return (
    <div className='p-4 md:p-6'>
      <TransactionHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <TransactionTable
        transactions={filtered}
        onView={handleView}
        isLoading={loading}
        onDelete={handleDeleteClick}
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

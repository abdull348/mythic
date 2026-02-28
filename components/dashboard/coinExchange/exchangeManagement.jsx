import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import axios from 'axios';
import ExchangeHeader from './exchangeHeader';
import ExchangeTable from './exchangeTable';
import ExchangeViewModal from './exchangeViewModal';

export default function ExchangeManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [exchanges, setExchanges] = useState([]);
  const [selectedExchange, setSelectedExchange] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.user);

  const fetchExchanges = async () => {
    try {
      const response = await axios.get('/api/coin/exchange', {
        headers: {
          Authorization: `Bearer ${user?.email}`,
        },
      });

      const data = response.data?.exchanges || response.data || [];
      const formatted = data.map((item) => ({
        _id: item._id,
        userId: item.userId,
        coinsAmount: item.coinsAmount,
        usdtAmount: item.usdtAmount,
        status: item.status,
        createdAt: item.createdAt,
      }));

      setExchanges(formatted);
    } catch (error) {
      toast.error('Failed to fetch exchange requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, [user?.email]);

  const handleView = (exchange) => {
    setSelectedExchange(exchange);
    setIsViewOpen(true);
  };

  const handleApprove = async (exchangeId) => {
    try {
      await axios.post(
        `/api/coin/exchange/approve`,
        { exchangeId },
        {
          headers: {
            Authorization: `Bearer ${user?.email}`,
          },
        }
      );

      toast.success('Exchange request approved successfully!');
      setIsViewOpen(false);
      fetchExchanges();
    } catch (error) {
      toast.error('Failed to approve exchange request');
    }
  };

  const handleDecline = async (exchangeId) => {
    try {
      await axios.put(
        `/api/coin/exchange/decline`,
        { exchangeId },
        {
          headers: {
            Authorization: `Bearer ${user?.email}`,
          },
        }
      );

      toast.success('Exchange request declined');
      setIsViewOpen(false);
      fetchExchanges();
    } catch (error) {
      toast.error('Failed to decline exchange request');
    }
  };

  return (
    <div className='p-4 md:p-6'>
      <ExchangeHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <ExchangeTable
        data={exchanges.filter((item) =>
          item.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase())
        )}
        onView={handleView}
        isLoading={loading}
      />

      <ExchangeViewModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        attempt={selectedExchange}
        onApprove={() => handleApprove(selectedExchange?._id)}
        onDecline={() => handleDecline(selectedExchange?._id)}
      />
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import GatewayHeader from './gatewayHeader';
import GatewayTable from './gatewayTable';
import GatewayModal from './gatewayModal';
import axios from 'axios';

export default function GatewayManagement() {
  const { user } = useSelector((state) => state.user);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGateway, setSelectedGateway] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gateways, setGateways] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    totalItems: 0,
    totalPages: 0,
  });

  const fetchGateways = async (page = 1, limit = 12) => {
    setLoading(true);
    try {
      const API_URL = `/api/account-detail?page=${page}&limit=${limit}`;
      const res = await fetch(API_URL, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();

      if (data && data.data) {
        const formattedData = data.data.map((gateway) => ({
          id: gateway.id,
          name: gateway.name,
          accountHolderName: gateway.details?.accountHolderName || 'N/A',
          merchant: gateway.merchant,
          method: gateway.method,
          status: gateway.status
            ? gateway.status.charAt(0).toUpperCase() +
              gateway.status.slice(1).toLowerCase()
            : 'Pending',
          details: {
            ...gateway.details,
            network: gateway.details?.network || '',
            accountHolder: gateway.details?.accountHolderName || '',
            bankName: gateway.details?.bankName || '',
            bankAddress: gateway.details?.bankAddress || '',
            iban: gateway.details?.IBAN || '',
            swiftBic: gateway.details?.swiftBicCode || '',
            walletAddress: gateway.details?.walletAddress || '',
          },
        }));

        setGateways(formattedData);
        setPagination(
          data.pagination || {
            page: page,
            limit: limit,
            totalItems: data.data.length,
            totalPages: 1,
          }
        );
      } else {
        console.warn('No data found in response');
        setGateways([]);
        setPagination({
          page: 1,
          limit: 12,
          totalItems: 0,
          totalPages: 0,
        });
      }
    } catch (error) {
      console.error('Error in fetchGateways:', error);
      toast.error(`Failed to load gateways: ${error.message}`);
      setGateways([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.email) {
      fetchGateways();
    } else {
      console.log('No user email found, skipping fetch');
      setLoading(false);
    }
  }, [user?.email]);

  const handlePageChange = (newPage) => {
    fetchGateways(newPage, pagination.limit);
  };

  const handleView = (gateway) => {
    setSelectedGateway(gateway);
    setIsModalOpen(true);
  };

  const handleApprove = async (id) => {
    try {
      const toastId = toast.loading('Approving payment method...');
      const res = await axios.patch(`/api/account-detail/approve?id=${id}`);
      await fetchGateways();
      toast.success('Payment method approved successfully!', { id: toastId });
    } catch (error) {
      console.error(
        'Approve error:',
        error.response?.data?.message || error.message
      );
    }
  };

  const handleDecline = async (id) => {
    try {
      const toastId = toast.loading('Declining payment method...');
      setGateways(
        gateways.map((gw) =>
          gw.id === id ? { ...gw, status: 'Declined' } : gw
        )
      );
      toast.success('Payment method declined!', { id: toastId });
    } catch (error) {
      console.error('Decline error:', error);
    }
  };

  const handleExport = () => {
    toast.success('Exporting gateways data...');
  };

  const handleDelete = async (id) => {
    if (!id) {
      toast.error('No gateway ID provided');
      return;
    }

    try {
      const res = await fetch('/api/account-detail', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) throw new Error('Failed to delete');

      toast.success('Payment method deleted!');
      fetchGateways(pagination.page, pagination.limit);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const filteredGateways = gateways.filter((gw) =>
    Object.values(gw).some(
      (value) =>
        value &&
        value.toString().toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <div className='p-4 md:p-6'>
      <GatewayHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <GatewayTable
        gateways={filteredGateways}
        onView={handleView}
        onDelete={handleDelete}
        isLoading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
      />

      <GatewayModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        gateway={selectedGateway}
        onApprove={() => handleApprove(selectedGateway?.id)}
        onDecline={() => handleDecline(selectedGateway?.id)}
      />
    </div>
  );
}

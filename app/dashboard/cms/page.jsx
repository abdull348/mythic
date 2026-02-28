'use client';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import CustomerHeader from '@/components/dashboard/customersManagement/customerHeader';
import CustomerTable from '@/components/dashboard/customersManagement/customerTable';
import CustomerComplaintModal from '@/components/dashboard/customersManagement/complaintModal';

export default function CustomerManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customers, setCustomers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    totalItems: 0,
    totalPages: 0,
  });

  const { user } = useSelector((state) => state.user);

  const handleAdd = (customer) => {
    setSelectedCustomer(customer);
    setIsComplaintModalOpen(true);
  };
  const fetchCustomers = async (page = 1, limit = 12) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/user?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        cache: 'no-store',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load users');

      if (data.data && data.pagination) {
        setCustomers(data.data);
        setPagination(
          data.pagination || {
            page: page,
            limit: limit,
            totalItems: data.data.length,
            totalPages: 1,
          }
        );
      } else {
        // Regular array response (fallback)
        const users = Array.isArray(data) ? data : [data];
        setCustomers(users);
        setPagination({
          page: 1,
          limit: 12,
          totalItems: 0,
          totalPages: 0,
        });
      }
    } catch (error) {
      toast.error(error.message || 'Something went wrong!');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    fetchCustomers(newPage, pagination.limit);
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSendComplaint = async (complaintData) => {
    try {
      const res = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: complaintData.customerId,
          senderId: user._id,
          message: `${complaintData.title}: ${complaintData.description}`,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send complaint');
      }

      toast.success('Complaint sent successfully!');
    } catch (error) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setIsComplaintModalOpen(false);
    }
  };

  return (
    <div className='p-4 md:p-6'>
      <CustomerHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <CustomerTable
        customers={customers}
        searchQuery={searchQuery}
        onComplaintClick={(customer) => {
          setSelectedCustomer(customer);
          setIsComplaintModalOpen(true);
        }}
        onAdd={handleAdd}
        isLoading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
      />

      {isComplaintModalOpen && (
        <CustomerComplaintModal
          isOpen={isComplaintModalOpen}
          onClose={() => setIsComplaintModalOpen(false)}
          customer={selectedCustomer}
          onSubmit={handleSendComplaint}
        />
      )}
    </div>
  );
}

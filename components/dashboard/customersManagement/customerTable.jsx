import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ScanFace, Trash2 } from 'lucide-react';
import CustomerDetailsModal from './customerDetailsModal';
import { getCategoryClass } from '@/components/shared/constants';
import Pagination from '@/components/shared/pagination';

const StatusBadge = ({ status }) => {
  const statusStyles = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-yellow-100 text-yellow-800',
    decline: 'bg-red-100 text-red-800',
  };

  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${
        statusStyles[status.toLowerCase()]
      }`}
    >
      {status}
    </span>
  );
};

export default function CustomerTable({
  searchQuery,
  onAdd,
  customers,
  isLoading,
  pagination = null,
  onPageChange,
}) {
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const transformCustomerData = (data) => {
    return data.map((user, index) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      admin: user.adminName || 'N/A',
      invitationCode: user.invitationCode || 'N/A',
      level: user.level || '',
      merchant: user.merchantName || 'N/A',
      wallet: user.walletBalance || 0,
      withdrawal: user.withdrawalBalance || 0,
      answers: user.trainingDone?.length || 0,
      status: user.otpVerified ? 'Active' : 'Inactive',
      accountEdited: [],
      internalMessage: '',
      answersRecord: [],
    }));
  };

  const transformed = transformCustomerData(customers || []);
  const query = searchQuery.toLowerCase();
  const filteredCustomers = transformed.filter(
    (customer) =>
      customer.name.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query)
  );

  const fields = [
    'name',
    'email',
    'invitationCode',
    'level',
    'wallet',
    'withdrawal',
    'merchant',
    'admin',
    'internalMessage',
    'assessmentRecord',
  ];

  const renderField = (customer, field) => {
    const value = customer[field];

    if (field === 'status') return <StatusBadge status={value} />;

    if (field === 'internalMessage') {
      return (
        <button
          onClick={() => {
            onAdd(customer);
          }}
          className='px-2 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition duration-150 whitespace-nowrap'
        >
          Message
        </button>
      );
    }

    if (['assessmentRecord'].includes(field)) {
      return (
        <Link href={`/dashboard/attempts?userId=${customer?.id}`}>
          <button className='px-2 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition duration-150 whitespace-nowrap'>
            View
          </button>
        </Link>
      );
    }

    if (field === 'level') {
      return (
        <span
          className={`px-2 inline-flex text-xs font-semibold rounded-full capitalize whitespace-nowrap ${getCategoryClass(
            value
          )}`}
        >
          {value || '--'}
        </span>
      );
    }

    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'object') return JSON.stringify(value);

    // Format wallet and withdrawal amounts
    if (field === 'wallet' || field === 'withdrawal') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value || 0);
    }

    return value;
  };

  useEffect(() => {
    console.log('Selected Customer: ', selectedCustomer);
  }, [selectedCustomer]);

  return (
    <>
      <div className='bg-white rounded-md shadow border border-gray-200'>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200'>
            <thead className='bg-gray-50'>
              <tr>
                {fields.map((field) => (
                  <th
                    key={field}
                    className='px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap'
                  >
                    {field.split(/(?=[A-Z])/).join(' ')}
                  </th>
                ))}
                <th className='px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap'>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200'>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={fields.length + 1}
                    className='py-10 text-center text-gray-500'
                  >
                    <div className='flex justify-center items-center gap-2'>
                      <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                      <span>Loading customers..</span>
                    </div>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={fields.length + 1}
                    className='py-10 text-center text-gray-500'
                  >
                    No customer available.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    {fields
                      .filter((field) => field !== 'actions')
                      .map((field) => (
                        <td
                          key={`${customer.id}-${field}`}
                          className='px-6 py-2 text-sm text-gray-500 whitespace-nowrap'
                        >
                          {renderField(customer, field)}
                        </td>
                      ))}

                    <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                      <div className='flex justify-end items-center gap-4'>
                        <button
                          onClick={() => setSelectedCustomer(customer)}
                          className='text-blue-600 hover:text-blue-800 whitespace-nowrap'
                        >
                          <ScanFace className='w-4 h-4' />
                        </button>
                        <button className='text-red-600 hover:text-red-800 whitespace-nowrap'>
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selectedCustomer && (
          <CustomerDetailsModal
            customer={selectedCustomer}
            fields={fields}
            onClose={() => setSelectedCustomer(null)}
          />
        )}
      </div>
      {pagination && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          itemsPerPage={pagination.limit}
          onPageChange={onPageChange}
        />
      )}
    </>
  );
}

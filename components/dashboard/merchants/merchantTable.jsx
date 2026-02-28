import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Edit, Trash2 } from 'lucide-react';
import MerchantEditModal from './merchantEditModal';

const HEADERS = [
  'Merchant',
  'Email',
  'Assigned Users',
  'TRC Address',
  'ERC Address',
  'Actions',
];

export default function MerchantTable({
  merchants = [],
  setMerchants,
  isLoading,
}) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const { user } = useSelector((state) => state.user);

  const handleEdit = (merchant) => {
    setSelectedMerchant(merchant);
    setEditModalOpen(true);
  };

  const handleSave = (updatedData) => {
    setMerchants((prev) =>
      prev.map((merchant) =>
        merchant._id === updatedData._id ? updatedData : merchant
      )
    );
  };

  const handleDelete = async (merchant) => {
    toast((t) => (
      <div className='p-4 bg-white rounded-lg shadow-lg text-gray-800 w-[300px]'>
        <h4 className='font-semibold text-lg mb-1'>Are you sure?</h4>
        <p className='text-sm text-gray-600 mb-4'>
          Do you really want to delete merchant
        </p>
        <div className='flex justify-end space-x-3'>
          <button
            className='px-3 py-1.5 bg-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-300 transition'
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </button>

          <button
            className='px-3 py-1.5 bg-red-600 rounded-md text-sm text-white hover:bg-red-700 transition'
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                const response = await fetch(`/api/user?id=${merchant._id}`, {
                  method: 'DELETE',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.email}`,
                  },
                });

                const data = await response.json();

                if (!response.ok) {
                  throw new Error(data.message || 'Failed to delete merchant');
                }

                toast.success(`Merchant deleted successfully`);

                setMerchants((prev) =>
                  prev.filter((m) => m._id !== merchant._id)
                );
              } catch (error) {
                toast.error(error.message || 'Failed to delete merchant');
              }
            }}
          >
            Yes, Delete
          </button>
        </div>
      </div>
    ));
  };

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100'>
      <div className='overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              {HEADERS.map((title, idx) => (
                <th
                  key={idx}
                  className={`px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider ${
                    title === 'Actions' ? 'text-right' : 'text-left'
                  }`}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className='bg-white divide-y divide-gray-200'>
            {isLoading ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  <div className='flex justify-center items-center gap-2'>
                    <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                    <span>Loading merchants..</span>
                  </div>
                </td>
              </tr>
            ) : merchants.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No users available.
                </td>
              </tr>
            ) : (
              merchants.map((merchant, index) => (
                <tr key={merchant._id || index}>
                  <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                    {merchant.name}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {merchant.email}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {merchant?.userCount}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {merchant.trcAddress}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {merchant.ercAddress}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      className='text-blue-600 hover:text-blue-800 mr-4'
                      onClick={() => handleEdit(merchant)}
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      className='text-red-600 hover:text-red-800'
                      onClick={() => handleDelete(merchant)}
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <MerchantEditModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        merchant={selectedMerchant}
        onSave={handleSave}
      />
    </div>
  );
}

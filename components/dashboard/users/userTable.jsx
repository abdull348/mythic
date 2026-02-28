import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import WalletEditModal from './walletEditModal';
import UserEditModal from './userEditModal';
import { getCategoryClass } from '@/components/shared/constants';

const HEADERS = [
  'Name',
  'Email',
  'Level',
  'Merchant',
  'Wallet',
  'Withdraw Password',
  'Actions',
];

export default function UserTable({ users = [], isLoading, refreshUsers }) {
  const { user: currentUser } = useSelector((state) => state.user);

  const [editModalOpen, setEditUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditUserOpen(true);
  };
  const handleWalletEdit = (user) => {
    setSelectedUser(user);
    setWalletModalOpen(true);
  };

  const handleWalletSave = async (data) => {
    try {
      const response = await fetch(`/api/transactions/reward`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: currentUser.email,
        },
        body: JSON.stringify({
          userId: selectedUser._id,
          amount: data.amount,
          transactionType: data.transactionType,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update wallet');
      }

      toast.success('Wallet updated successfully');
      setWalletModalOpen(false);
      refreshUsers();
    } catch (error) {
      toast.error(error.message || 'Failed to update wallet');
    }
  };

  const handleSave = async (updatedData) => {
    try {
      const response = await fetch(`/api/user?id=${selectedUser._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.email}`,
        },
        body: JSON.stringify(updatedData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update user');
      }

      toast.success('User updated successfully');
      setEditUserOpen(false);

      refreshUsers((prevUsers) =>
        prevUsers.map((u) =>
          u._id === selectedUser._id ? { ...u, ...updatedData } : u
        )
      );
    } catch (error) {
      toast.error(error.message || 'Failed to update user');
    }
  };

  const handleDelete = async (userId) => {
    toast((t) => (
      <div className='p-4 bg-white rounded-lg shadow-lg text-gray-800 w-[300px]'>
        <h4 className='font-semibold text-lg mb-1'>Are you sure?</h4>
        <p className='text-sm text-gray-600 mb-4'>
          Do you really want to delete user?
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
                const response = await fetch(`/api/user?id=${userId}`, {
                  method: 'DELETE',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${currentUser.email}`,
                  },
                });

                const data = await response.json();

                if (!response.ok) {
                  throw new Error(data.message || 'Failed to delete user');
                }

                toast.success(`User deleted successfully`);
                refreshUsers((prevUsers) =>
                  prevUsers.filter((u) => u._id !== userId)
                );
              } catch (error) {
                toast.error(error.message || 'Failed to delete user');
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
                    <span>Loading users...</span>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No users available.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id}>
                  <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-600'>
                    {user.name}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-600'>
                    {user.email}
                  </td>
                  <td className='px-6 py-2 whitespace-nowrap text-sm'>
                    <span
                      className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getCategoryClass(
                        user.level
                      )}`}
                    >
                      {user?.level || '--'}
                    </span>
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-600'>
                    {user.merchantName || 'N/A'}
                  </td>
                  <td className='px-6 py-2 whitespace-nowrap text-sm text-gray-700'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='text-green-600'>
                        ${parseFloat(user.walletBalance || 0).toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleWalletEdit(user)}
                        className='px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition duration-150'
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-600'>
                    {user.withdrawPassword}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      className='text-blue-600 hover:text-blue-800 mr-4'
                      onClick={() => handleEdit(user)}
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      className='text-red-600 hover:text-red-800'
                      onClick={() => handleDelete(user._id)}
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
      <WalletEditModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
        user={selectedUser}
        onSave={handleWalletSave}
      />
      <UserEditModal
        isOpen={editModalOpen}
        onClose={() => setEditUserOpen(false)}
        user={selectedUser}
        onSave={handleSave}
      />
    </div>
  );
}

import { useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Edit, Trash2 } from 'lucide-react';
import AdminEditModal from './adminEditModal';

const HEADERS = ['Name', 'Email', 'Merchants', 'Actions'];

export default function AdminTable({ admins = [], isLoading, refreshAdmins }) {
  const [editModalOpen, setEditAdminOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const { user } = useSelector((state) => state.user);

  const handleEdit = (admin) => {
    setSelectedAdmin(admin);
    setEditAdminOpen(true);
  };

  const handleSave = async (updatedData) => {
    refreshAdmins((prevAdmins) =>
      prevAdmins.map((a) =>
        a._id === selectedAdmin._id ? { ...a, ...updatedData } : a
      )
    );
  };

  const handleDelete = async (admin) => {
    toast((t) => (
      <div className='p-4 bg-white rounded-lg shadow-lg text-gray-800 w-[300px]'>
        <h4 className='font-semibold text-lg mb-1'>Are you sure?</h4>
        <p className='text-sm text-gray-600 mb-4'>
          Do you really want to delete admin{' '}
          <span className='font-semibold text-red-600'>{admin.name}</span>?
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
                const response = await fetch(`/api/user?id=${admin._id}`, {
                  method: 'DELETE',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.email}`,
                  },
                });

                const data = await response.json();

                if (!response.ok) {
                  throw new Error(data.message || 'Failed to delete admin');
                }

                toast.success(`Admin "${admin.name}" deleted successfully`);
                refreshAdmins((prevAdmins) =>
                  prevAdmins.filter((a) => a._id !== admin._id)
                );
              } catch (error) {
                toast.error(error.message || 'Failed to delete admin');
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
                <td colSpan={5} className='py-10 text-center text-gray-500'>
                  <div className='flex justify-center items-center gap-2'>
                    <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                    <span>Loading admins..</span>
                  </div>
                </td>
              </tr>
            ) : admins.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No admin available.
                </td>
              </tr>
            ) : (
              admins.map((admin, index) => (
                <tr key={admin.id || index}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {admin.name}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {admin.email}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {admin.connectedMerchants || '0'}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      className='text-blue-600 hover:text-blue-800 mr-4'
                      onClick={() => handleEdit(admin)}
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      className='text-red-600 hover:text-red-800'
                      onClick={() => handleDelete(admin)}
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

      <AdminEditModal
        isOpen={editModalOpen}
        onClose={() => setEditAdminOpen(false)}
        admin={selectedAdmin}
        onSave={handleSave}
      />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function UserEditModal({ isOpen, onClose, user, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    level: '',
    withdrawPassword: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        level: user.level || '',
        withdrawPassword: user.withdrawPassword || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    onSave({ ...user, ...formData });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center'>
      <div className='bg-white rounded-xl shadow-lg w-full max-w-md px-6 py-7 relative'>
        <div className='flex justify-between items-center mb-6'>
          <h2 className='text-xl font-semibold text-gray-800'>Edit User</h2>
          <button onClick={onClose}>
            <X className='w-6 h-6 text-gray-500 hover:text-gray-700 transition' />
          </button>
        </div>

        <div className='space-y-5'>
          {/* Name */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              User Name
            </label>
            <input
              type='text'
              name='name'
              value={formData.name}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter user name'
            />
          </div>

          {/* Email */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Email
            </label>
            <input
              type='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter email address'
            />
          </div>

          {/* Level Dropdown */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              User Level
            </label>
            <select
              name='level'
              value={formData.level}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-Question Repositorymd text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
            >
              <option value=''>Select Level</option>
              <option value='intern'>Intern</option>
              <option value='junior'>Junior</option>
              <option value='advanced'>Advanced</option>
              <option value='senior'>Senior</option>
              <option value='expert'>Expert</option>
              <option value='master'>Master</option>
            </select>
          </div>

          {/* Wallet Password */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Wallet Password
            </label>
            <input
              type='text'
              name='withdrawPassword'
              value={formData.withdrawPassword}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter Wallet password'
            />
          </div>
        </div>

        {/* Actions */}
        <div className='mt-6 flex justify-end gap-4'>
          <button
            onClick={onClose}
            className='px-4 py-1.5 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition'
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className='px-4 py-1.5 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition'
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

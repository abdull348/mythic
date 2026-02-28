import { User } from 'lucide-react';
import { useSelector } from 'react-redux';

export default function ProfileForm({ formData, setFormData, onSubmit }) {
  const { user } = useSelector((state) => state.user);

  return (
    <div className='flex-1'>
      <h2 className='text-lg text-gray-700 font-semibold mb-4 flex items-center'>
        <User className='w-5 h-5 mr-2 text-gray-500' />
        Personal Information
      </h2>

      <form onSubmit={onSubmit}>
        <div className='mb-4'>
          <div className='flex items-center'>
            <div className='w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xl'>
              {formData.name
                ? formData.name.split(' ').map((n) => n[0])
                : user?.name
                ? user.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                : 'A'}
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <label className='block text-sm font-medium text-gray-700 mb-1'>
            Full Name
          </label>
          <input
            type='text'
            value={formData.name || user?.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className='w-full px-3 py-1.5 border text-gray-600 border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
          />
        </div>

        <div className='mb-4'>
          <label className='block text-sm font-medium text-gray-700 mb-1'>
            Email Address
          </label>
          <input
            type='email'
            value={formData.email || user?.email || ''}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className='w-full px-3 py-1.5 border text-gray-600 border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
          />
        </div>

        <button
          type='submit'
          className='bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-md'
        >
          Update Profile
        </button>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { User, Edit, Save, X, Award, Mail, Key, Globe } from 'lucide-react';
import { setUser } from '@/lib/redux/userSlice';
import WalletBalance from './walletBalance';

const Profile = ({ userData }) => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.user);
  const [username, setUsername] = useState(userData?.username || '');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    username: userData?.username || '',
    email: userData?.email || '',
    stage: userData?.stage || 'Beginner',
    invitationCode: userData?.invitationCode || '',
    walletBalance: userData?.walletBalance || 0,
    currency: userData?.currency || 'USD',
    language: userData?.language || 'English',
    twoFactorEnabled: userData?.twoFactorEnabled || false,
  });
  const handleUsernameChange = (e) => setUsername(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({ name: username }),
      });

      if (!res.ok) {
        throw new Error('Failed to update profile');
      }

      const data = await res.json();

      dispatch(setUser({ user: data.user }));

      setFormData((prev) => ({
        ...prev,
        username: data.user.username || username,
      }));
    } catch (err) {
      console.error('❌ Update error:', err);
    }

    setEditMode(false);
  };

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6'>
      <WalletBalance />

      <div className='bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden'>
        <div className='flex items-center justify-between p-5'>
          <h2 className='text-lg md:text-xl font-bold text-gray-900'>
            Personal Info
          </h2>
          <button
            onClick={() => (editMode ? setEditMode(false) : setEditMode(true))}
            className={`flex items-center gap-2 px-4 py-2 rounded-md ${
              editMode
                ? 'bg-gray-200 text-gray-800'
                : 'bg-indigo-500 text-white'
            }`}
          >
            {editMode ? (
              <>
                <X size={18} />
                Cancel
              </>
            ) : (
              <>
                <Edit size={18} />
                Edit Profile
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className='p-6 md:p-8 space-y-6'>
            <div className='flex items-center gap-6'>
              <div className='relative'>
                <div className='w-20 h-20 md:w-24 md:h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden'>
                  <User className='w-10 h-10 text-gray-500' />
                </div>
                {editMode && (
                  <button
                    type='button'
                    className='absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-indigo-500 text-white px-3 py-1 rounded-full text-xs'
                  >
                    Change
                  </button>
                )}
              </div>
              <div className='flex-1'>
                {editMode ? (
                  <input
                    name='username'
                    value={username}
                    onChange={handleUsernameChange}
                    className='w-full p-2 border-b text-sm text-gray-700 border-gray-300 focus:outline-none focus:border-indigo-500 font-semibold'
                  />
                ) : (
                  <h3 className='text-lg md:text-xl font-semibold text-gray-900'>
                    {formData.username}
                  </h3>
                )}
                <div className='flex items-center mt-1'>
                  <Award className='h-4 w-4 text-amber-500 mr-1' />
                  <span className='text-sm text-gray-600'>
                    Level: {formData.stage}
                  </span>
                </div>
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Email
                </label>
                {editMode ? (
                  <input
                    type='email'
                    name='email'
                    defaultValue={formData.email}
                    className='w-full p-3 border text-sm text-gray-700 border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                  />
                ) : (
                  <div className='flex items-center border text-sm text-gray-700 p-3 border-gray-200 rounded-md'>
                    <Mail className='h-5 w-5 text-gray-500 mr-2' />
                    <span>{formData.email}</span>
                  </div>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Invitation Code
                </label>
                {editMode ? (
                  <input
                    name='invitationCode'
                    defaultValue={formData.invitationCode}
                    className='w-full p-3 border text-sm text-gray-700 border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                  />
                ) : (
                  <div className='flex items-center border text-sm text-gray-700 p-3 border-gray-200 rounded-md'>
                    <Key className='h-5 w-5 text-gray-500 mr-2' />
                    <span>{formData.invitationCode || 'Not set'}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {editMode && (
            <div className='px-6 md:px-8 py-4 bg-gray-50 border-t border-gray-200 flex justify-end'>
              <button
                type='submit'
                className='flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-md'
              >
                <Save size={18} />
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Profile;

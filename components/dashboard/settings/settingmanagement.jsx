import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '@/lib/redux/userSlice';
import ProfileForm from './profileForm';
import PasswordForm from './passwordForm';
import SuccessAlert from './successAlert';

export default function SettingsManagement() {
  const { user } = useSelector((state) => state.user);
  const router = useRouter();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogout = () => {
    dispatch(logout());
    router.push('/signin');
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage('Profile updated successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage('Password changed successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className='p-4 md:p-6'>
      <div className='bg-white rounded-md shadow-sm p-6 border border-gray-100 mb-6'>
        <div className='flex justify-between items-center mb-6'>
          <h1 className='text-2xl text-gray-800 font-bold'>Profile Settings</h1>
          <button
            onClick={handleLogout}
            className='bg-red-100 hover:bg-red-200 text-red-700 px-4 py-1.5 rounded-md text-md font-medium transition focus:outline-none focus:ring-1 focus:ring-red-500'
          >
            Logout
          </button>
        </div>
        <SuccessAlert message={successMessage} />
        <div className='flex flex-col md:flex-row gap-8'>
          <ProfileForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleProfileSubmit}
          />
          <PasswordForm
            currentPassword={currentPassword}
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            setCurrentPassword={setCurrentPassword}
            setNewPassword={setNewPassword}
            setConfirmPassword={setConfirmPassword}
            onSubmit={handlePasswordSubmit}
          />
        </div>
      </div>
    </div>
  );
}

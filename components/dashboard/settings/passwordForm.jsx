import { Lock } from 'lucide-react';
import PasswordInput from './passwordInput';

export default function PasswordForm({
  currentPassword,
  newPassword,
  confirmPassword,
  setCurrentPassword,
  setNewPassword,
  setConfirmPassword,
  onSubmit,
}) {
  return (
    <div className='flex-1 mt-4'>
      <h2 className='text-lg text-gray-700 font-semibold mb-4 flex items-center'>
        <Lock className='w-5 h-5 mr-2 text-gray-500' />
        Change Password
      </h2>

      <form onSubmit={onSubmit}>
        <PasswordInput
          label='Current Password'
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <PasswordInput
          label='New Password'
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <PasswordInput
          label='Confirm New Password'
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button
          type='submit'
          className='bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-md'
        >
          Change Password
        </button>
      </form>
    </div>
  );
}

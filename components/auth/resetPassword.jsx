import {
  confirmPasswordValidation,
  passwordValidation,
} from '@/components/shared/constants';
import { PasswordInput } from '.';

export const ResetPassword = ({
  register,
  errors,
  showPassword,
  setShowPassword,
  onSubmit,
  watchedPassword,
  isLoading,
}) => {
  return (
    <form onSubmit={onSubmit} className='space-y-6'>
      <div className='space-y-6 p-5 md:p-10 bg-white rounded-md border border-gray-200 shadow-md'>
        <div className='text-center'>
          <h1 className='text-2xl font-bold text-gray-900 mb-2'>
            Set Your New Password
          </h1>
          <p className='text-sm text-gray-600 max-w-xs mx-auto'>
            Enter and confirm your new password to secure your account.
          </p>
        </div>

        <PasswordInput
          id='newPassword'
          label='New Password'
          register={register}
          errors={errors}
          validation={passwordValidation}
          placeholder='New password'
          showPassword={showPassword}
          setShowPassword={setShowPassword}
        />

        <PasswordInput
          id='confirmPassword'
          label='Confirm Password'
          register={register}
          errors={errors}
          validation={confirmPasswordValidation(watchedPassword)}
          placeholder='Confirm password'
          showPassword={showPassword}
          setShowPassword={setShowPassword}
        />

        <button
          type='submit'
          disabled={isLoading}
          className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500 ${
            isLoading ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          {isLoading ? 'Resetting...' : 'Reset Password'}
        </button>
      </div>
    </form>
  );
};

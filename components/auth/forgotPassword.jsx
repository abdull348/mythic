import { emailValidation } from '@/components/shared/constants';
import { FormInput } from '.';

export const ForgotPassword = ({
  register,
  errors,
  onSubmit,
  setAuthStep,
  isLoading,
}) => {
  return (
    <form onSubmit={onSubmit} className='space-y-6'>
      <div className='space-y-6 p-5 md:p-10 bg-white rounded-md border border-gray-200 shadow-sm'>
        <div className='text-center'>
          <h1 className='text-2xl font-bold text-gray-900 mb-2'>
            Reset Your Password
          </h1>
          <p className='mt-2 text-sm text-gray-600 max-w-xs mx-auto'>
            Please enter your registered email address. We'll send you OTP to
            help you securely reset your account password.
          </p>
        </div>

        <FormInput
          id='email'
          label='Email'
          type='email'
          register={register}
          errors={errors}
          validation={emailValidation}
          placeholder='john@example.com'
        />

        <button
          type='submit'
          disabled={isLoading}
          className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500 ${
            isLoading ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          {isLoading ? 'Sending OTP...' : 'Send OTP'}
        </button>
        <div className='text-center'>
          <button
            type='button'
            onClick={() => setAuthStep('login')}
            className='text-sm font-medium text-blue-500'
          >
            Back to Login
          </button>
        </div>
      </div>
    </form>
  );
};

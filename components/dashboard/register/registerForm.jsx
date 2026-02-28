import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams, useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setUser } from '@/lib/redux/userSlice';
import {
  nameValidation,
  emailValidation,
  passwordValidation,
  addressValidation,
  inputStyle,
} from '@/components/shared/constants';

const RegisterForm = ({ onSubmit, initialEmail = '' }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [showPasswords, setShowPasswords] = useState(false);
  const toggleShowPasswords = () => setShowPasswords((prev) => !prev);
  const searchParams = useSearchParams();
  const userId = searchParams.get('id');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: initialEmail,
      password: '',
      confirmPassword: '',
      trcAddress: '',
      ercAddress: '',
    },
  });

  const password = watch('password');
  const email = watch('email');

  useEffect(() => {
    const fetchUserEmail = async () => {
      if (!userId) return;

      try {
        const res = await fetch(`/api/user?id=${userId}`);
        const data = await res.json();

        if (res.ok) {
          setValue('email', data.email);
        } else {
          console.error('Error:', data.message);
        }
      } catch (error) {
        console.error('Error fetching email:', error);
      }
    };

    fetchUserEmail();
  }, [userId, setValue]);

  const handleFormSubmit = async (formData) => {
    try {
      // 1. Update the merchant
      const updateRes = await fetch(`/api/user?id=${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          password: formData.password,
          trcAddress: formData.trcAddress,
          ercAddress: formData.ercAddress,
        }),
      });

      const updateResult = await updateRes.json();

      if (!updateRes.ok) {
        throw new Error(updateResult.error || 'Failed to update merchant');
      }

      // 2. Auto-login the user
      const loginRes = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password: formData.password,
        }),
      });

      const loginResult = await loginRes.json();

      if (!loginRes.ok) {
        throw new Error(loginResult.error || 'Login failed after registration');
      }

      const { token, user } = loginResult;

      // 3. Save to Redux
      dispatch(setUser({ token, user }));

      // 4. Redirect (optional)
      router.push('/dashboard');
    } catch (error) {
      console.error('Error:', error.message);
    }
  };

  return (
    <div className='w-full max-w-md mx-auto bg-white border border-gray-200 rounded-md shadow-lg p-6 md:p-12'>
      <div className='mb-6 text-center'>
        <h2 className='text-2xl font-bold text-gray-800'>
          Complete Registration
        </h2>
        <p className='text-gray-500 text-lg mt-2'>Set up your account</p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className='space-y-7'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Full Name
            </label>
            <input
              type='text'
              {...register('name', nameValidation)}
              className={inputStyle(errors.name)}
              placeholder='John Doe'
            />
            {errors.name && (
              <p className='text-sm text-red-600 mt-1'>{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Email
            </label>
            <input
              type='email'
              {...register('email', emailValidation)}
              readOnly={!!initialEmail}
              className={`${inputStyle(errors.email)} ${
                initialEmail ? 'bg-gray-50' : ''
              }`}
              placeholder='your@email.com'
            />
            {errors.email && (
              <p className='text-sm text-red-600 mt-1'>
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Password
            </label>
            <div className='relative'>
              <input
                type={showPasswords ? 'text' : 'password'}
                {...register('password', passwordValidation)}
                className={inputStyle(errors.password)}
                placeholder='••••••••'
              />
              <button
                type='button'
                onClick={toggleShowPasswords}
                className='absolute right-3 top-2.5'
              >
                {showPasswords ? (
                  <Eye className='h-4 w-4 text-gray-400' />
                ) : (
                  <EyeOff className='h-4 w-4 text-gray-400' />
                )}
              </button>
            </div>
            {errors.password && (
              <p className='text-sm text-red-600 mt-1'>
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Confirm Password
            </label>
            <div className='relative'>
              <input
                type={showPasswords ? 'text' : 'password'}
                {...register('confirmPassword')}
                className={inputStyle(errors.confirmPassword)}
                placeholder='••••••••'
              />
              <button
                type='button'
                onClick={toggleShowPasswords}
                className='absolute right-3 top-2.5'
              >
                {showPasswords ? (
                  <Eye className='h-4 w-4 text-gray-400' />
                ) : (
                  <EyeOff className='h-4 w-4 text-gray-400' />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className='text-sm text-red-600 mt-1'>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              TRC20 Wallet Address
            </label>
            <input
              type='text'
              {...register('trcAddress', addressValidation)}
              className={inputStyle(errors.trcAddress)}
              placeholder='T...'
            />
            {errors.trcAddress && (
              <p className='text-sm text-red-600 mt-1'>
                {errors.trcAddress.message}
              </p>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              ERC20 Wallet Address
            </label>
            <input
              type='text'
              {...register('ercAddress', addressValidation)}
              className={inputStyle(errors.ercAddress)}
              placeholder='0x...'
            />
            {errors.ercAddress && (
              <p className='text-sm text-red-600 mt-1'>
                {errors.ercAddress.message}
              </p>
            )}
          </div>
        </div>

        <button
          type='submit'
          disabled={isSubmitting}
          className={`w-full flex justify-center py-2 px-4 mt-5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-600 ${
            isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          {isSubmitting ? 'Creating account...' : 'Complete Registration'}
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;

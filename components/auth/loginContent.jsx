import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import {
  emailValidation,
  passwordValidation,
} from '@/components/shared/constants';
import { FormInput, PasswordInput } from '.';
import GoogleTranslate from '../shared/GoogleTranslate';

export const LoginContent = ({
  register,
  errors,
  showPassword,
  setShowPassword,
  onSubmit,
  setAuthStep,
  isLoading,
}) => {
  return (
    <>
      <div className='w-full sm:px-2 lg:px-8 lg:pt-6 pb-6 flex justify-between items-center'>
        <div className='flex items-center'>
          <Image
            src='/register_black.png'
            alt='Logo'
            className='w-20 md:24 h-auto'
            width={250}
            height={250}
            priority
          />
        </div>
        <div className='my-2'>
          <GoogleTranslate />
        </div>
      </div>

      <div className='max-w-md w-full mx-auto'>
        <div className='text-center mb-10'>
          <h1 className='text-3xl font-bold text-gray-900 mb-2'>
            Welcome back
          </h1>
          <p className='text-gray-600'>Sign in to your account to continue</p>
        </div>

        <form onSubmit={onSubmit} className='space-y-6'>
          <FormInput
            id='email'
            label='Email address'
            type='email'
            register={register}
            errors={errors}
            validation={emailValidation}
            placeholder='john@example.com'
          />

          <div>
            <div className='flex items-center justify-between mb-1'>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700'
              >
                Password
              </label>
              <button
                type='button'
                onClick={() => setAuthStep('email')}
                className='text-sm font-medium text-blue-500'
              >
                Forgot password?
              </button>
            </div>
            <PasswordInput
              id='password'
              register={register}
              errors={errors}
              validation={passwordValidation}
              placeholder='••••••••'
              showPassword={showPassword}
              setShowPassword={setShowPassword}
            />
          </div>

          <div>
            <button
              type='submit'
              disabled={isLoading}
              className={`group relative w-full flex items-center justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500 focus:outline-none ${
                isLoading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
              <ChevronRight className='ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform' />
            </button>
          </div>
        </form>

        <div className='mt-8 text-center'>
          <p className='text-sm text-gray-600'>
            New to Mythic?{' '}
            <Link
              href='/signup'
              className='font-medium text-indigo-500 transition duration-150 ease-in-out'
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

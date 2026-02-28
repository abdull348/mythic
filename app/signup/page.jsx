'use client';
import { useState } from 'react';
import { setUser } from '@/lib/redux/userSlice';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AuthLayout,
  FormInput,
  PasswordInput,
  GenderRadio,
  OTPInput,
  SuccessMessage,
} from '@/components/auth';
import {
  confirmPasswordValidation,
  emailValidation,
  passwordValidation,
  nameValidation,
} from '@/components/shared/constants';
import GoogleTranslate from '@/components/shared/GoogleTranslate';

export default function SignupPage() {
  const [authStep, setAuthStep] = useState('signup');
  const [emailForOtp, setEmailForOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password', '');

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Failed to register');
      }

      setEmailForOtp(result.email);
      setAuthStep('otp');
      toast.success('OTP sent to your email!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpSubmit = async (finalOtp) => {
    setIsVerifying(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailForOtp, otp: finalOtp }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Invalid or expired OTP');

      const loginRes = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailForOtp,
          password: watch('password'),
        }),
      });

      const loginResult = await loginRes.json();
      if (!loginRes.ok) throw new Error(loginResult.error || 'Login failed');

      const { token, user } = loginResult;
      dispatch(setUser({ token, user }));
      localStorage.setItem('auth', JSON.stringify({ token, user }));

      toast.success('OTP verified successfully!');
      setAuthStep('done');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <AuthLayout authStep={authStep}>
      {authStep === 'signup' && (
        <div className='w-full sm:px-2 lg:px-8 lg:pt-6 pb-6 flex justify-between items-center'>
          <div className='flex items-center'>
            <Image
              src='/register_black.png'
              alt='Logo'
              width={250}
              height={250}
              className='w-20 md:24 h-auto'
              priority
            />
          </div>
          <div className='my-4'>
            <GoogleTranslate />
          </div>
        </div>
      )}

      <div className='max-w-md w-full mx-auto'>
        {authStep === 'signup' && (
          <div className='text-center mb-8'>
            <h1 className='text-3xl font-bold text-gray-900 mb-2'>
              Create Account
            </h1>
            <p className='text-gray-600'>
              Join our platform and unlock advanced features
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
          {authStep === 'signup' && (
            <>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <FormInput
                  id='name'
                  label='Username'
                  register={register}
                  errors={errors}
                  validation={nameValidation}
                  placeholder='johndoe'
                />
                <FormInput
                  id='email'
                  label='Email'
                  type='email'
                  register={register}
                  errors={errors}
                  validation={emailValidation}
                  placeholder='john@example.com'
                />
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <PasswordInput
                  id='password'
                  label='Password'
                  register={register}
                  errors={errors}
                  validation={passwordValidation}
                  placeholder='••••••••'
                />
                <PasswordInput
                  id='confirmPassword'
                  label='Confirm Password'
                  register={register}
                  errors={errors}
                  validation={confirmPasswordValidation(password)}
                  placeholder='••••••••'
                />
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <PasswordInput
                  id='withdrawPassword'
                  label='Withdraw Password'
                  register={register}
                  errors={errors}
                  validation={{
                    required: 'Withdraw password is required',
                    minLength: {
                      value: 6,
                      message:
                        'Withdraw password must be at least 6 characters',
                    },
                  }}
                  placeholder='••••••'
                />
                <FormInput
                  id='invitationCode'
                  label='Invitation Code'
                  register={register}
                  placeholder='Merchant invitation code'
                />
              </div>

              <GenderRadio register={register} errors={errors} watch={watch} />
              <div className='pt-2'>
                <button
                  type='submit'
                  disabled={isSubmitting}
                  className={`group relative w-full flex items-center justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500 focus:outline-none focus:ring-1 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out ${
                    isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting ? 'Processing...' : 'Register'}
                  {!isSubmitting && (
                    <ChevronRight className='ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform' />
                  )}
                </button>
              </div>
            </>
          )}

          {authStep === 'otp' && (
            <OTPInput
              onSubmit={handleOtpSubmit}
              email={emailForOtp}
              isVerifying={isVerifying}
            />
          )}

          {authStep === 'done' && (
            <SuccessMessage
              title='Welcome Aboard!'
              description='Your account has been successfully created! Get ready to embark on an interactive journey filled with challenges, quizzes, and level-ups designed just for you.'
              buttonText='Start Your Adventure'
              onButtonClick={() => {
                router.push('/training');
              }}
            />
          )}
        </form>

        {authStep === 'signup' && (
          <div className='mt-8 text-center'>
            <p className='text-sm text-gray-600'>
              Already have an account?{' '}
              <Link href='/signin' className='font-medium text-blue-500'>
                Sign in
              </Link>
            </p>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

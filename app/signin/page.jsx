'use client';
import axios from 'axios';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { setUser } from '@/lib/redux/userSlice';
import toast from 'react-hot-toast';
import {
  AuthLayout,
  LoginContent,
  OTPInput,
  ForgotPassword,
  ResetPassword,
  SuccessMessage,
} from '@/components/auth';

export default function LoginPage() {
  const [authStep, setAuthStep] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [language, setLanguage] = useState('en');
  const [emailForReset, setEmailForReset] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.user);

  const {
    register,
    handleSubmit,
    watch,
    reset: resetForm,
    formState: { errors },
  } = useForm();

  const watchedPassword = watch('newPassword');

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const onSubmitLogin = async (data) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });

      const result = await res.json();

      if (res.ok) {
        const { token, user } = result;
        dispatch(setUser({ token, user }));
        localStorage.setItem('auth', JSON.stringify({ token, user }));
        toast.success('Successfully logged in!');
      } else {
        const errorMessage = result.message || 'Invalid credentials';
        toast.error(errorMessage);
      }
    } catch (error) {
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (data) => {
    setIsSendingOtp(true);
    try {
      await axios.post('/api/auth/forgot-password', {
        email: data.email,
      });
      setEmailForReset(data.email);
      setAuthStep('otp');
      toast.success('OTP sent to your email!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const verifyOtp = async (otp) => {
    setIsVerifyingOtp(true);
    try {
      await axios.post('/api/auth/verify-otp', {
        email: emailForReset,
        otp,
      });
      setAuthStep('reset');
      toast.success('OTP verified successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const resetPassword = async (data) => {
    setIsResetting(true);
    try {
      await axios.post('/api/auth/reset-password', {
        email: emailForReset,
        newPassword: data.newPassword,
      });
      resetForm();
      setAuthStep('done');
      toast.success('Password reset successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <AuthLayout authStep={authStep}>
      {authStep === 'login' && (
        <LoginContent
          register={register}
          errors={errors}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          onSubmit={handleSubmit(onSubmitLogin)}
          language={language}
          setLanguage={setLanguage}
          setAuthStep={setAuthStep}
          isLoading={isLoading}
        />
      )}
      <div className='max-w-md w-full mx-auto'>
        {authStep === 'email' && (
          <ForgotPassword
            register={register}
            errors={errors}
            onSubmit={handleSubmit(sendOtp)}
            setAuthStep={setAuthStep}
            isLoading={isSendingOtp}
          />
        )}
        {authStep === 'otp' && (
          <OTPInput
            onSubmit={verifyOtp}
            email={emailForReset}
            isLoading={isVerifyingOtp}
          />
        )}
        {authStep === 'reset' && (
          <ResetPassword
            register={register}
            errors={errors}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            onSubmit={handleSubmit(resetPassword)}
            watchedPassword={watchedPassword}
            isLoading={isResetting}
          />
        )}

        {authStep === 'done' && (
          <SuccessMessage
            title='Password Reset Successful!'
            description='You can now log in with your new password.'
            buttonText='Back to Login'
            onButtonClick={() => {
              setAuthStep('login');
              resetForm();
            }}
          />
        )}
      </div>
    </AuthLayout>
  );
}

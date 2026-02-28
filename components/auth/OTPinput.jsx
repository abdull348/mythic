import { useRef, useState } from 'react';

export const OTPInput = ({ onSubmit, email, isVerifying }) => {
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [otpError, setOtpError] = useState(false);
  const otpRefs = useRef([]);

  const handleOtpChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) return;

    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    setOtpError(false);

    if (val && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp];
      if (newOtp[index]) {
        newOtp[index] = '';
      } else if (index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
      setOtp(newOtp);
    }
  };

  const handleSubmit = () => {
    if (otp.some((digit) => digit.trim() === '')) {
      setOtpError(true);
      return;
    }
    onSubmit(otp.join(''));
  };

  return (
    <div className='space-y-6 p-5 md:p-10 bg-white rounded-md border border-gray-200 shadow-md'>
      <div className='text-center'>
        <h1 className='text-2xl font-bold text-gray-900 mb-2'>
          Verify Your Identity
        </h1>
        <p className='text-sm text-gray-600 max-w-xs mx-auto'>
          Enter the 6-digit verification code, sent to {email} to continue.
        </p>
      </div>

      <div className='flex justify-center gap-2'>
        {[...Array(6)].map((_, i) => (
          <input
            key={i}
            type='text'
            maxLength={1}
            className='w-10 h-10 text-center text-sm bg-white/5 border border-gray-400 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500'
            value={otp[i] || ''}
            onChange={(e) => handleOtpChange(e, i)}
            onKeyDown={(e) => handleOtpKeyDown(e, i)}
            ref={(el) => (otpRefs.current[i] = el)}
          />
        ))}
      </div>

      {otpError && (
        <p className='text-sm text-red-400 text-center'>
          Please enter all 6 digits.
        </p>
      )}

      <button
        type='button'
        onClick={handleSubmit}
        disabled={isVerifying || otp.length !== 6}
        className={`mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
          isVerifying ? 'opacity-70 cursor-not-allowed' : ''
        }`}
      >
        {isVerifying ? 'Verifying...' : 'Verify OTP'}
      </button>
    </div>
  );
};

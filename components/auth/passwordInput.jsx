import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export const PasswordInput = ({
  id,
  label,
  register,
  errors,
  validation,
  placeholder,
  className = '',
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className='block text-sm font-medium text-gray-700 mb-1'
      >
        {label}
      </label>
      <div className='relative'>
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          {...register(id, validation)}
          className={`appearance-none block w-full px-3 py-2 text-sm text-gray-700 border ${
            errors?.[id] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out`}
          placeholder={placeholder}
        />
        <button
          type='button'
          className='absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400'
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <Eye className='h-4 w-4' aria-hidden='true' />
          ) : (
            <EyeOff className='h-4 w-4' aria-hidden='true' />
          )}
          <span className='sr-only'>
            {showPassword ? 'Hide password' : 'Show password'}
          </span>
        </button>
      </div>
      {errors?.[id] && (
        <p className='mt-1 text-sm text-red-600'>{errors[id].message}</p>
      )}
    </div>
  );
};

import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({ label, value, onChange }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className='mb-4'>
      <label className='block text-sm font-medium text-gray-700 mb-1'>
        {label}
      </label>
      <div className='relative'>
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 pl-10'
        />
        <Lock className='w-4 h-4 text-gray-400 absolute left-3 top-3' />
        <button
          type='button'
          onClick={() => setVisible((v) => !v)}
          className='absolute right-3 top-3 text-gray-500'
        >
          {visible ? (
            <Eye className='w-4 h-4' />
          ) : (
            <EyeOff className='w-4 h-4' />
          )}
        </button>
      </div>
    </div>
  );
}

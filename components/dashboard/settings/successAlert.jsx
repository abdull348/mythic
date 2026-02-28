import { Check } from 'lucide-react';

export default function SuccessAlert({ message }) {
  if (!message) return null;

  return (
    <div className='mb-6 bg-green-100 text-green-800 p-3 rounded-md flex items-center'>
      <Check className='w-5 h-5 mr-2' />
      {message}
    </div>
  );
}

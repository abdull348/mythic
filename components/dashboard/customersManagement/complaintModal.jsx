import { useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CustomerComplaintModal({
  isOpen,
  onClose,
  customer,
  onSubmit,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      customerId: customer.id,
      customerName: customer.name,
      title,
      description,
    });
    toast.success(`Complaint to ${customer.name} sent successfully!`);
    setTitle('');
    setDescription('');
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'>
      <div className='bg-white rounded-md p-6 w-full max-w-md'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl text-gray-800 font-semibold'>
            Send Complaint to {customer?.name}
          </h2>
          <button onClick={onClose}>
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className='mb-4'>
            <label className='block text-sm text-gray-700 font-medium mb-1'>
              Title
            </label>
            <input
              type='text'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className='w-full px-3 py-1.5 border rounded-md text-gray-700 border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
            />
          </div>
          <div className='mb-6'>
            <label className='block text-sm text-gray-700 font-medium mb-1'>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className='w-full px-3 py-1.5 border rounded-md text-gray-700 border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
            />
          </div>
          <div className='flex justify-end space-x-3'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-1.5 border rounded-md border-gray-300 text-gray-700 hover:bg-gray-50'
            >
              Cancel
            </button>
            <button
              type='submit'
              className='px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700'
            >
              Send Complaint
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

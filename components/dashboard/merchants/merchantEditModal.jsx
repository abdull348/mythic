import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function MerchantEditModal({
  isOpen,
  onClose,
  merchant,
  onSave,
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    trcAddress: '',
    ercAddress: '',
  });
  const [loading, setLoading] = useState(false);

  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    if (merchant) {
      setFormData({
        name: merchant.name || '',
        email: merchant.email || '',
        trcAddress: merchant.trcAddress || '',
        ercAddress: merchant.ercAddress || '',
      });
    }
  }, [merchant]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!merchant?._id) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/user?id=${merchant._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok) {
        onSave({ ...merchant, ...formData });
        toast.success('Updated Merchant successfully!');

        onClose();
      } else {
        toast.error('Failed to update!');
      }
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center'>
      <div className='bg-white rounded-xl shadow-lg w-full max-w-md px-6 py-7 relative'>
        <div className='flex justify-between items-center mb-6'>
          <h2 className='text-xl font-semibold text-gray-800'>Edit Merchant</h2>
          <button onClick={onClose}>
            <X className='w-6 h-6 text-gray-500 hover:text-gray-700 transition' />
          </button>
        </div>

        <div className='space-y-5'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Merchant Name
            </label>
            <input
              type='text'
              name='name'
              value={formData.name}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter merchant name'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Email
            </label>
            <input
              type='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter email address'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              TRC Address
            </label>
            <input
              type='text'
              name='trcAddress'
              value={formData.trcAddress}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter TRC address'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              ERC Address
            </label>
            <input
              type='text'
              name='ercAddress'
              value={formData.ercAddress}
              onChange={handleChange}
              className='w-full px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='Enter ERC address'
            />
          </div>
        </div>

        <div className='mt-6 flex justify-end gap-4'>
          <button
            onClick={onClose}
            className='px-4 py-1.5 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition'
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`px-4 py-1.5 rounded-md text-white transition ${
              loading
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Updating...' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

const categories = [
  'intern',
  'junior',
  'advanced',
  'senior',
  'expert',
  'master',
];

export default function SetLimitModal({
  isOpen,
  onClose,
  onSave,
  existingData = null,
}) {
  const { user } = useSelector((state) => state.user);

  const isEditing = !!existingData;

  const [formData, setFormData] = useState({
    level: '',
    dailyLimit: '',
    requiredAssessments: '',
    reward: '',
  });
  const handleSubmit = async () => {
    const { level, dailyLimit, requiredAssessments, reward } = formData;

    if (!level || !dailyLimit || !requiredAssessments || !reward) {
      alert('All fields are required.');
      return;
    }

    try {
      if (isEditing) {
        const res = await fetch('/api/training/level-config', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
          body: JSON.stringify({
            level,
            dailyLimit: Number(dailyLimit),
            requiredTrainings: Number(requiredAssessments),
            reward: Number(reward),
          }),
        });

        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.error || 'Failed to update level config');
        }

        const updated = await res.json();
        toast.success(`Updated limit for ${level}`);
        onSave(updated);
      } else {
        onSave(formData);
        toast.success(`Set limit for ${level}`);
      }

      onClose();
    } catch (error) {
      toast.error(error.message || 'Something went wrong');
    }
  };

  useEffect(() => {
    if (existingData) {
      setFormData({
        level: existingData.level || '',
        dailyLimit: existingData.dailyLimit || '',
        requiredAssessments:
          existingData.requiredAssessments ||
          existingData.requiredTrainings ||
          '',
        reward: existingData.reward || '',
      });
    } else {
      setFormData({
        level: '',
        dailyLimit: '',
        requiredAssessments: '',
        reward: '',
      });
    }
  }, [existingData, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4'>
      <div className='bg-white p-6 rounded-md w-full max-w-md'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold text-gray-700'>
            {isEditing ? 'Edit Limit' : 'Add Limit'}
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <div className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              User Level
            </label>
            <select
              name='level'
              value={formData.level}
              onChange={handleChange}
              className='w-full border border-gray-300 text-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500'
              required
            >
              <option value=''>Select Level</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Daily Set Limit
            </label>
            <input
              type='number'
              name='dailyLimit'
              value={formData.dailyLimit}
              onChange={handleChange}
              className='w-full border border-gray-300 text-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500'
              min='0'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Required Assessments
            </label>
            <input
              type='number'
              name='requiredAssessments'
              value={formData.requiredAssessments}
              onChange={handleChange}
              className='w-full border border-gray-300  text-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500'
              min='0'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Reward
            </label>
            <input
              type='number'
              name='reward'
              value={formData.reward}
              onChange={handleChange}
              className='w-full border border-gray-300 text-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500'
              min='0'
              step='0.01'
              required
            />
          </div>
        </div>

        <div className='flex justify-end space-x-2 mt-6'>
          <button
            onClick={onClose}
            className='px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50'
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md'
          >
            {isEditing ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
